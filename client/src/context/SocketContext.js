import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Map());
  const [typingUsers, setTypingUsers] = useState(new Map());
  const { user, token } = useAuth();

  useEffect(() => {
    if (user && token) {
      // Initialize socket connection
      const newSocket = io('http://localhost:5000', {
        auth: {
          token: token
        }
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setSocket(newSocket);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setSocket(null);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        toast.error('Connection failed');
      });

      // Handle user online/offline status
      newSocket.on('user-online', (data) => {
        setOnlineUsers(prev => {
          const updated = new Map(prev);
          updated.set(data.userId, {
            isOnline: true,
            lastSeen: data.lastSeen
          });
          return updated;
        });
      });

      newSocket.on('user-offline', (data) => {
        setOnlineUsers(prev => {
          const updated = new Map(prev);
          updated.set(data.userId, {
            isOnline: false,
            lastSeen: data.lastSeen
          });
          return updated;
        });
      });

      // Handle typing indicators
      newSocket.on('user-typing', (data) => {
        setTypingUsers(prev => {
          const updated = new Map(prev);
          const chatTyping = updated.get(data.chatId) || new Map();
          
          if (data.isTyping) {
            chatTyping.set(data.userId, data.userName);
          } else {
            chatTyping.delete(data.userId);
          }
          
          if (chatTyping.size === 0) {
            updated.delete(data.chatId);
          } else {
            updated.set(data.chatId, chatTyping);
          }
          
          return updated;
        });
      });

      // Handle errors
      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
        toast.error(error.message || 'Something went wrong');
      });

      return () => {
        newSocket.close();
      };
    }
  }, [user, token]);

  // Join chat room
  const joinChat = (chatId) => {
    if (socket) {
      socket.emit('join-chat', chatId);
    }
  };

  // Leave chat room
  const leaveChat = (chatId) => {
    if (socket) {
      socket.emit('leave-chat', chatId);
    }
  };

  // Send message
  const sendMessage = (messageData) => {
    if (socket) {
      socket.emit('send-message', messageData);
    }
  };

  // Send typing indicator
  const sendTyping = (chatId, isTyping) => {
    if (socket) {
      socket.emit('typing', { chatId, isTyping });
    }
  };

  // React to message
  const reactToMessage = (messageId, emoji) => {
    if (socket) {
      socket.emit('react-message', { messageId, emoji });
    }
  };

  // Mark message as read
  const markAsRead = (messageId, chatId) => {
    if (socket) {
      socket.emit('mark-read', { messageId, chatId });
    }
  };

  // Video/Voice call functions
  const callUser = (userId, offer, callType) => {
    if (socket) {
      socket.emit('call-user', { to: userId, offer, callType });
    }
  };

  const answerCall = (userId, answer) => {
    if (socket) {
      socket.emit('answer-call', { to: userId, answer });
    }
  };

  const sendIceCandidate = (userId, candidate) => {
    if (socket) {
      socket.emit('ice-candidate', { to: userId, candidate });
    }
  };

  const endCall = (userId) => {
    if (socket) {
      socket.emit('end-call', { to: userId });
    }
  };

  const rejectCall = (userId) => {
    if (socket) {
      socket.emit('reject-call', { to: userId });
    }
  };

  // Status update
  const updateStatus = (statusData) => {
    if (socket) {
      socket.emit('status-update', statusData);
    }
  };

  // Get user online status
  const getUserStatus = (userId) => {
    return onlineUsers.get(userId) || { isOnline: false, lastSeen: null };
  };

  // Get typing users for a chat
  const getTypingUsers = (chatId) => {
    return typingUsers.get(chatId) || new Map();
  };

  const value = {
    socket,
    onlineUsers,
    typingUsers,
    joinChat,
    leaveChat,
    sendMessage,
    sendTyping,
    reactToMessage,
    markAsRead,
    callUser,
    answerCall,
    sendIceCandidate,
    endCall,
    rejectCall,
    updateStatus,
    getUserStatus,
    getTypingUsers
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};