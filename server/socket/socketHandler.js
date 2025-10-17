const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Chat = require('../models/Chat');
const Message = require('../models/Message');

const socketHandler = (io) => {
  // Store active users
  const activeUsers = new Map();

  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`User ${socket.user.name} connected`);

    // Add user to active users
    activeUsers.set(socket.userId, {
      socketId: socket.id,
      user: socket.user,
      lastSeen: new Date()
    });

    // Update user online status
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: true,
      lastSeen: new Date()
    });

    // Join user to their chats
    const userChats = await Chat.find({
      users: { $elemMatch: { $eq: socket.userId } }
    });

    userChats.forEach(chat => {
      socket.join(chat._id.toString());
    });

    // Broadcast user online status to contacts
    socket.broadcast.emit('user-online', {
      userId: socket.userId,
      isOnline: true,
      lastSeen: new Date()
    });

    // Handle joining a chat room
    socket.on('join-chat', (chatId) => {
      socket.join(chatId);
      console.log(`User ${socket.user.name} joined chat ${chatId}`);
    });

    // Handle leaving a chat room
    socket.on('leave-chat', (chatId) => {
      socket.leave(chatId);
      console.log(`User ${socket.user.name} left chat ${chatId}`);
    });

    // Handle sending messages
    socket.on('send-message', async (data) => {
      try {
        const { chatId, content, messageType, media, replyTo, location, contact } = data;

        // Verify user is part of the chat
        const chat = await Chat.findById(chatId);
        if (!chat || !chat.users.includes(socket.userId)) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }

        // Create message
        const messageData = {
          sender: socket.userId,
          content,
          chat: chatId,
          messageType: messageType || 'text',
          media,
          replyTo,
          location,
          contact
        };

        // Handle disappearing messages
        if (chat.groupSettings?.disappearingMessages?.enabled) {
          const duration = chat.groupSettings.disappearingMessages.duration * 60 * 60 * 1000;
          messageData.expiresAt = new Date(Date.now() + duration);
        }

        const message = await Message.create(messageData);

        // Update chat's latest message
        await Chat.findByIdAndUpdate(chatId, { 
          latestMessage: message._id,
          updatedAt: new Date()
        });

        // Populate message details
        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name avatar')
          .populate('replyTo', 'content sender messageType')
          .populate('replyTo.sender', 'name');

        // Send to all users in the chat
        io.to(chatId).emit('new-message', populatedMessage);

        // Send delivery confirmation to sender
        socket.emit('message-sent', { messageId: message._id });

        // Mark as delivered for online users
        const onlineUsers = chat.users.filter(userId => 
          activeUsers.has(userId.toString()) && userId.toString() !== socket.userId
        );

        if (onlineUsers.length > 0) {
          await Message.findByIdAndUpdate(message._id, {
            $push: {
              deliveredTo: onlineUsers.map(userId => ({
                user: userId,
                deliveredAt: new Date()
              }))
            }
          });
        }

      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicators
    socket.on('typing', (data) => {
      const { chatId, isTyping } = data;
      socket.to(chatId).emit('user-typing', {
        userId: socket.userId,
        userName: socket.user.name,
        isTyping
      });
    });

    // Handle message reactions
    socket.on('react-message', async (data) => {
      try {
        const { messageId, emoji } = data;

        const message = await Message.findById(messageId);
        if (!message) {
          socket.emit('error', { message: 'Message not found' });
          return;
        }

        // Check if user already reacted with this emoji
        const existingReaction = message.reactions.find(
          reaction => reaction.user.toString() === socket.userId && reaction.emoji === emoji
        );

        if (existingReaction) {
          // Remove reaction
          message.reactions = message.reactions.filter(
            reaction => !(reaction.user.toString() === socket.userId && reaction.emoji === emoji)
          );
        } else {
          // Add reaction
          message.reactions.push({
            user: socket.userId,
            emoji
          });
        }

        await message.save();

        // Broadcast reaction update
        io.to(message.chat.toString()).emit('message-reaction', {
          messageId,
          reactions: message.reactions,
          userId: socket.userId,
          emoji,
          action: existingReaction ? 'remove' : 'add'
        });

      } catch (error) {
        console.error('React message error:', error);
        socket.emit('error', { message: 'Failed to react to message' });
      }
    });

    // Handle message read receipts
    socket.on('mark-read', async (data) => {
      try {
        const { messageId, chatId } = data;

        if (messageId) {
          // Mark specific message as read
          const message = await Message.findById(messageId);
          if (message && !message.readBy.some(read => read.user.toString() === socket.userId)) {
            message.readBy.push({
              user: socket.userId,
              readAt: new Date()
            });
            await message.save();

            // Notify sender
            io.to(message.chat.toString()).emit('message-read', {
              messageId,
              userId: socket.userId,
              readAt: new Date()
            });
          }
        } else if (chatId) {
          // Mark all messages in chat as read
          await Message.updateMany(
            {
              chat: chatId,
              sender: { $ne: socket.userId },
              'readBy.user': { $ne: socket.userId }
            },
            {
              $push: {
                readBy: {
                  user: socket.userId,
                  readAt: new Date()
                }
              }
            }
          );

          // Notify other users in chat
          socket.to(chatId).emit('messages-read', {
            chatId,
            userId: socket.userId,
            readAt: new Date()
          });
        }

      } catch (error) {
        console.error('Mark read error:', error);
        socket.emit('error', { message: 'Failed to mark as read' });
      }
    });

    // Handle video/voice call events
    socket.on('call-user', (data) => {
      const { to, offer, callType } = data;
      const targetUser = activeUsers.get(to);
      
      if (targetUser) {
        io.to(targetUser.socketId).emit('incoming-call', {
          from: socket.userId,
          fromUser: socket.user,
          offer,
          callType
        });
      } else {
        socket.emit('call-failed', { message: 'User is offline' });
      }
    });

    socket.on('answer-call', (data) => {
      const { to, answer } = data;
      const targetUser = activeUsers.get(to);
      
      if (targetUser) {
        io.to(targetUser.socketId).emit('call-answered', {
          from: socket.userId,
          answer
        });
      }
    });

    socket.on('ice-candidate', (data) => {
      const { to, candidate } = data;
      const targetUser = activeUsers.get(to);
      
      if (targetUser) {
        io.to(targetUser.socketId).emit('ice-candidate', {
          from: socket.userId,
          candidate
        });
      }
    });

    socket.on('end-call', (data) => {
      const { to } = data;
      const targetUser = activeUsers.get(to);
      
      if (targetUser) {
        io.to(targetUser.socketId).emit('call-ended', {
          from: socket.userId
        });
      }
    });

    socket.on('reject-call', (data) => {
      const { to } = data;
      const targetUser = activeUsers.get(to);
      
      if (targetUser) {
        io.to(targetUser.socketId).emit('call-rejected', {
          from: socket.userId
        });
      }
    });

    // Handle user status updates
    socket.on('status-update', async (data) => {
      try {
        // Broadcast status update to contacts
        const user = await User.findById(socket.userId).populate('contacts.user');
        const contactIds = user.contacts.map(contact => contact.user._id.toString());

        contactIds.forEach(contactId => {
          const contactUser = activeUsers.get(contactId);
          if (contactUser) {
            io.to(contactUser.socketId).emit('contact-status-update', {
              userId: socket.userId,
              status: data
            });
          }
        });

      } catch (error) {
        console.error('Status update error:', error);
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User ${socket.user.name} disconnected`);

      // Remove from active users
      activeUsers.delete(socket.userId);

      // Update user offline status
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: new Date()
      });

      // Broadcast user offline status
      socket.broadcast.emit('user-offline', {
        userId: socket.userId,
        isOnline: false,
        lastSeen: new Date()
      });
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  // Cleanup inactive users periodically
  setInterval(() => {
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

    for (const [userId, userData] of activeUsers.entries()) {
      if (userData.lastSeen < fiveMinutesAgo) {
        activeUsers.delete(userId);
        User.findByIdAndUpdate(userId, {
          isOnline: false,
          lastSeen: userData.lastSeen
        }).catch(console.error);
      }
    }
  }, 60000); // Check every minute
};

module.exports = socketHandler;