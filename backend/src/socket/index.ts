import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Message from '../models/Message';
import Chat from '../models/Chat';

interface AuthSocket extends Socket {
  userId?: string;
}

export const initializeSocket = (io: Server) => {
  // Authentication middleware
  io.use(async (socket: AuthSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret') as { userId: string };
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket: AuthSocket) => {
    console.log('User connected:', socket.userId);

    // Update user online status
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: true,
      socketId: socket.id
    });

    // Join user's personal room
    socket.join(socket.userId!);

    // Notify contacts that user is online
    const user = await User.findById(socket.userId).populate('contacts');
    user?.contacts.forEach((contact: any) => {
      io.to(contact._id.toString()).emit('user-online', {
        userId: socket.userId,
        isOnline: true
      });
    });

    // Join chat rooms
    socket.on('join-chat', async (chatId: string) => {
      socket.join(chatId);
      console.log(`User ${socket.userId} joined chat ${chatId}`);
    });

    // Leave chat room
    socket.on('leave-chat', (chatId: string) => {
      socket.leave(chatId);
      console.log(`User ${socket.userId} left chat ${chatId}`);
    });

    // Send message
    socket.on('send-message', async (data: {
      chatId: string;
      content: string;
      messageType: string;
      replyTo?: string;
    }) => {
      try {
        const message = new Message({
          sender: socket.userId,
          chat: data.chatId,
          content: data.content,
          messageType: data.messageType || 'text',
          replyTo: data.replyTo
        });

        await message.save();
        await message.populate('sender', '-password');
        if (data.replyTo) {
          await message.populate('replyTo');
        }

        // Update chat's last message
        await Chat.findByIdAndUpdate(data.chatId, {
          lastMessage: message._id,
          lastMessageTime: message.createdAt
        });

        // Emit to all users in chat
        io.to(data.chatId).emit('new-message', message);

        // Update unread count for other participants
        const chat = await Chat.findById(data.chatId);
        chat?.participants.forEach((participantId: any) => {
          if (participantId.toString() !== socket.userId) {
            const currentCount = chat.unreadCount.get(participantId.toString()) || 0;
            chat.unreadCount.set(participantId.toString(), currentCount + 1);
          }
        });
        await chat?.save();
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('message-error', { error: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing', (data: { chatId: string; isTyping: boolean }) => {
      socket.to(data.chatId).emit('user-typing', {
        userId: socket.userId,
        chatId: data.chatId,
        isTyping: data.isTyping
      });
    });

    // Message read
    socket.on('message-read', async (data: { messageId: string; chatId: string }) => {
      try {
        const message = await Message.findById(data.messageId);
        if (message) {
          const alreadyRead = message.readBy.some(r => r.user.toString() === socket.userId);
          
          if (!alreadyRead) {
            message.readBy.push({ user: socket.userId as any, readAt: new Date() });
            
            // Update delivered status
            if (!message.deliveredTo.includes(socket.userId as any)) {
              message.deliveredTo.push(socket.userId as any);
            }

            await message.save();

            // Notify sender
            io.to(data.chatId).emit('message-status-updated', {
              messageId: data.messageId,
              status: 'read',
              userId: socket.userId
            });
          }

          // Clear unread count
          const chat = await Chat.findById(data.chatId);
          if (chat) {
            chat.unreadCount.set(socket.userId!, 0);
            await chat.save();
          }
        }
      } catch (error) {
        console.error('Error updating message read status:', error);
      }
    });

    // Message delivered
    socket.on('message-delivered', async (data: { messageId: string; chatId: string }) => {
      try {
        const message = await Message.findById(data.messageId);
        if (message && !message.deliveredTo.includes(socket.userId as any)) {
          message.deliveredTo.push(socket.userId as any);
          message.status = 'delivered';
          await message.save();

          io.to(data.chatId).emit('message-status-updated', {
            messageId: data.messageId,
            status: 'delivered',
            userId: socket.userId
          });
        }
      } catch (error) {
        console.error('Error updating message delivered status:', error);
      }
    });

    // Voice/Video call signaling
    socket.on('call-user', (data: { to: string; offer: any; callType: string }) => {
      io.to(data.to).emit('incoming-call', {
        from: socket.userId,
        offer: data.offer,
        callType: data.callType
      });
    });

    socket.on('answer-call', (data: { to: string; answer: any }) => {
      io.to(data.to).emit('call-answered', {
        from: socket.userId,
        answer: data.answer
      });
    });

    socket.on('ice-candidate', (data: { to: string; candidate: any }) => {
      io.to(data.to).emit('ice-candidate', {
        from: socket.userId,
        candidate: data.candidate
      });
    });

    socket.on('end-call', (data: { to: string }) => {
      io.to(data.to).emit('call-ended', {
        from: socket.userId
      });
    });

    socket.on('reject-call', (data: { to: string }) => {
      io.to(data.to).emit('call-rejected', {
        from: socket.userId
      });
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log('User disconnected:', socket.userId);

      // Update user offline status
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: new Date(),
        socketId: null
      });

      // Notify contacts that user is offline
      const user = await User.findById(socket.userId).populate('contacts');
      user?.contacts.forEach((contact: any) => {
        io.to(contact._id.toString()).emit('user-online', {
          userId: socket.userId,
          isOnline: false,
          lastSeen: new Date()
        });
      });
    });
  });
};
