import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import { io, Socket } from 'socket.io-client';
import { toast } from 'react-hot-toast';

const MainApp: React.FC = () => {
  const { user, token } = useAuthStore();
  const { setOnlineUsers, addOnlineUser, removeOnlineUser } = useChatStore();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || !token) return;

    // Initialize socket connection
    const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
      auth: {
        token,
        userId: user._id,
      },
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setIsLoading(false);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    newSocket.on('userOnline', (userId: string) => {
      addOnlineUser(userId);
    });

    newSocket.on('userOffline', (userId: string) => {
      removeOnlineUser(userId);
    });

    newSocket.on('onlineUsers', (userIds: string[]) => {
      setOnlineUsers(userIds);
    });

    newSocket.on('error', (error: string) => {
      toast.error(error);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [user, token, addOnlineUser, removeOnlineUser, setOnlineUsers]);

  useEffect(() => {
    // Load initial data
    const loadInitialData = async () => {
      try {
        const [chatsResponse, contactsResponse] = await Promise.all([
          fetch('/api/chats', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('/api/contacts', {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (chatsResponse.ok) {
          const chats = await chatsResponse.json();
          useChatStore.getState().setChats(chats);
        }

        if (contactsResponse.ok) {
          const contacts = await contactsResponse.json();
          useChatStore.getState().setContacts(contacts);
        }
      } catch (error) {
        console.error('Error loading initial data:', error);
      }
    };

    if (token) {
      loadInitialData();
    }
  }, [token]);

  if (isLoading) {
    return (
      <div className="main-app-loading">
        <div className="loading-spinner"></div>
        <p>Connecting to WhatsApp...</p>
      </div>
    );
  }

  return (
    <div className="main-app">
      <Sidebar socket={socket} />
      <ChatArea socket={socket} />
    </div>
  );
};

export default MainApp;