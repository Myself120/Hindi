import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';
import toast from 'react-hot-toast';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState({});
  const [loading, setLoading] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [statuses, setStatuses] = useState([]);
  
  const { user } = useAuth();
  const { socket, joinChat, leaveChat } = useSocket();

  // Fetch all chats
  const fetchChats = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/chats');
      setChats(response.data);
    } catch (error) {
      console.error('Fetch chats error:', error);
      toast.error('Failed to load chats');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch messages for a chat
  const fetchMessages = useCallback(async (chatId, page = 1) => {
    try {
      const response = await axios.get(`/api/messages/${chatId}?page=${page}&limit=50`);
      const chatMessages = response.data;
      
      setMessages(prev => ({
        ...prev,
        [chatId]: page === 1 ? chatMessages : [...(prev[chatId] || []), ...chatMessages]
      }));
      
      return chatMessages;
    } catch (error) {
      console.error('Fetch messages error:', error);
      toast.error('Failed to load messages');
      return [];
    }
  }, []);

  // Fetch contacts
  const fetchContacts = useCallback(async () => {
    try {
      const response = await axios.get('/api/users/contacts');
      setContacts(response.data);
    } catch (error) {
      console.error('Fetch contacts error:', error);
    }
  }, []);

  // Fetch statuses
  const fetchStatuses = useCallback(async () => {
    try {
      const response = await axios.get('/api/status');
      setStatuses(response.data);
    } catch (error) {
      console.error('Fetch statuses error:', error);
    }
  }, []);

  // Create or get one-on-one chat
  const createChat = async (userId) => {
    try {
      const response = await axios.post('/api/chats', { userId });
      const chat = response.data;
      
      // Update chats list
      setChats(prev => {
        const existingIndex = prev.findIndex(c => c._id === chat._id);
        if (existingIndex >= 0) {
          return prev;
        }
        return [chat, ...prev];
      });
      
      return chat;
    } catch (error) {
      console.error('Create chat error:', error);
      toast.error('Failed to create chat');
      return null;
    }
  };

  // Create group chat
  const createGroupChat = async (name, users, description, avatar) => {
    try {
      const response = await axios.post('/api/chats/group', {
        name,
        users,
        description,
        avatar
      });
      
      const groupChat = response.data;
      setChats(prev => [groupChat, ...prev]);
      toast.success('Group created successfully!');
      
      return groupChat;
    } catch (error) {
      console.error('Create group chat error:', error);
      toast.error('Failed to create group');
      return null;
    }
  };

  // Send message
  const sendMessage = async (chatId, messageData) => {
    try {
      const response = await axios.post('/api/messages', {
        chatId,
        ...messageData
      });
      
      const message = response.data;
      
      // Add message to local state immediately
      setMessages(prev => ({
        ...prev,
        [chatId]: [...(prev[chatId] || []), message]
      }));
      
      // Update chat's latest message
      setChats(prev => prev.map(chat => 
        chat._id === chatId 
          ? { ...chat, latestMessage: message, updatedAt: new Date() }
          : chat
      ));
      
      return message;
    } catch (error) {
      console.error('Send message error:', error);
      toast.error('Failed to send message');
      return null;
    }
  };

  // Upload file
  const uploadFile = async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post('/api/upload/single', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Upload file error:', error);
      toast.error('Failed to upload file');
      return null;
    }
  };

  // Search users
  const searchUsers = async (query) => {
    try {
      const response = await axios.get(`/api/users/search?query=${encodeURIComponent(query)}`);
      return response.data;
    } catch (error) {
      console.error('Search users error:', error);
      return [];
    }
  };

  // Add contact
  const addContact = async (userId, name) => {
    try {
      const response = await axios.post('/api/users/contacts', { userId, name });
      setContacts(prev => [...prev, response.data]);
      toast.success('Contact added successfully!');
      return response.data;
    } catch (error) {
      console.error('Add contact error:', error);
      toast.error('Failed to add contact');
      return null;
    }
  };

  // React to message
  const reactToMessage = async (messageId, emoji) => {
    try {
      const response = await axios.put(`/api/messages/${messageId}/react`, { emoji });
      
      // Update message in local state
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(chatId => {
          updated[chatId] = updated[chatId].map(msg =>
            msg._id === messageId ? response.data : msg
          );
        });
        return updated;
      });
      
      return response.data;
    } catch (error) {
      console.error('React to message error:', error);
      toast.error('Failed to react to message');
      return null;
    }
  };

  // Delete message
  const deleteMessage = async (messageId, deleteFor = 'me') => {
    try {
      await axios.delete(`/api/messages/${messageId}?deleteFor=${deleteFor}`);
      
      // Update message in local state
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(chatId => {
          if (deleteFor === 'everyone') {
            updated[chatId] = updated[chatId].map(msg =>
              msg._id === messageId 
                ? { ...msg, isDeleted: true, content: '', media: null }
                : msg
            );
          } else {
            updated[chatId] = updated[chatId].filter(msg => msg._id !== messageId);
          }
        });
        return updated;
      });
      
      toast.success('Message deleted');
    } catch (error) {
      console.error('Delete message error:', error);
      toast.error('Failed to delete message');
    }
  };

  // Forward message
  const forwardMessage = async (messageId, chatIds) => {
    try {
      await axios.post(`/api/messages/${messageId}/forward`, { chatIds });
      toast.success(`Message forwarded to ${chatIds.length} chat(s)`);
    } catch (error) {
      console.error('Forward message error:', error);
      toast.error('Failed to forward message');
    }
  };

  // Star/Unstar message
  const starMessage = async (messageId) => {
    try {
      await axios.put(`/api/messages/${messageId}/star`);
      
      // Update message in local state
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(chatId => {
          updated[chatId] = updated[chatId].map(msg => {
            if (msg._id === messageId) {
              const isStarred = msg.isStarred?.some(star => star.user === user.id);
              return {
                ...msg,
                isStarred: isStarred
                  ? msg.isStarred.filter(star => star.user !== user.id)
                  : [...(msg.isStarred || []), { user: user.id, starredAt: new Date() }]
              };
            }
            return msg;
          });
        });
        return updated;
      });
      
    } catch (error) {
      console.error('Star message error:', error);
      toast.error('Failed to star message');
    }
  };

  // Create status
  const createStatus = async (statusData) => {
    try {
      const response = await axios.post('/api/status', statusData);
      setStatuses(prev => [response.data, ...prev]);
      toast.success('Status posted!');
      return response.data;
    } catch (error) {
      console.error('Create status error:', error);
      toast.error('Failed to post status');
      return null;
    }
  };

  // View status
  const viewStatus = async (statusId) => {
    try {
      await axios.put(`/api/status/${statusId}/view`);
      
      // Update status in local state
      setStatuses(prev => prev.map(statusGroup => ({
        ...statusGroup,
        statuses: statusGroup.statuses.map(status =>
          status._id === statusId
            ? {
                ...status,
                viewedBy: [...status.viewedBy, { user: user.id, viewedAt: new Date() }]
              }
            : status
        )
      })));
      
    } catch (error) {
      console.error('View status error:', error);
    }
  };

  // Socket event handlers
  useEffect(() => {
    if (!socket) return;

    // Handle new messages
    socket.on('new-message', (message) => {
      setMessages(prev => ({
        ...prev,
        [message.chat]: [...(prev[message.chat] || []), message]
      }));
      
      // Update chat's latest message
      setChats(prev => prev.map(chat => 
        chat._id === message.chat 
          ? { ...chat, latestMessage: message, updatedAt: new Date() }
          : chat
      ));
    });

    // Handle message reactions
    socket.on('message-reaction', (data) => {
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(chatId => {
          updated[chatId] = updated[chatId].map(msg =>
            msg._id === data.messageId 
              ? { ...msg, reactions: data.reactions }
              : msg
          );
        });
        return updated;
      });
    });

    // Handle message read receipts
    socket.on('message-read', (data) => {
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(chatId => {
          updated[chatId] = updated[chatId].map(msg =>
            msg._id === data.messageId 
              ? { 
                  ...msg, 
                  readBy: [...(msg.readBy || []), { user: data.userId, readAt: data.readAt }]
                }
              : msg
          );
        });
        return updated;
      });
    });

    // Handle status updates
    socket.on('contact-status-update', (data) => {
      fetchStatuses();
    });

    return () => {
      socket.off('new-message');
      socket.off('message-reaction');
      socket.off('message-read');
      socket.off('contact-status-update');
    };
  }, [socket, fetchStatuses]);

  // Set active chat and join room
  const setActiveChatHandler = (chat) => {
    if (activeChat) {
      leaveChat(activeChat._id);
    }
    
    setActiveChat(chat);
    
    if (chat) {
      joinChat(chat._id);
      
      // Fetch messages if not already loaded
      if (!messages[chat._id]) {
        fetchMessages(chat._id);
      }
    }
  };

  // Initial data fetch
  useEffect(() => {
    if (user) {
      fetchChats();
      fetchContacts();
      fetchStatuses();
    }
  }, [user, fetchChats, fetchContacts, fetchStatuses]);

  const value = {
    chats,
    activeChat,
    messages,
    loading,
    contacts,
    statuses,
    setActiveChat: setActiveChatHandler,
    fetchChats,
    fetchMessages,
    createChat,
    createGroupChat,
    sendMessage,
    uploadFile,
    searchUsers,
    addContact,
    reactToMessage,
    deleteMessage,
    forwardMessage,
    starMessage,
    createStatus,
    viewStatus
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};