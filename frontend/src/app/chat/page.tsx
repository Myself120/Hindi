'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { socketService } from '@/lib/socket';
import Sidebar from '@/components/Sidebar';
import ChatHeader from '@/components/ChatHeader';
import MessageList from '@/components/MessageList';
import MessageInput from '@/components/MessageInput';

export default function ChatPage() {
  const router = useRouter();
  const { isAuthenticated, checkAuth, user } = useAuthStore();
  const { addMessage, updateMessage, setTyping } = useChatStore();

  useEffect(() => {
    checkAuth().then(() => {
      if (!isAuthenticated) {
        router.push('/auth/login');
      }
    });
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      const socket = socketService.getSocket();
      
      if (!socket) return;

      // Listen for new messages
      socket.on('new-message', (message) => {
        addMessage(message);
      });

      // Listen for typing indicators
      socket.on('user-typing', (data) => {
        setTyping(data.chatId, data.userId, data.isTyping);
      });

      // Listen for message status updates
      socket.on('message-status-updated', (data) => {
        // Update message status in store
        console.log('Message status updated:', data);
      });

      // Listen for user online/offline status
      socket.on('user-online', (data) => {
        console.log('User online status:', data);
      });

      return () => {
        socket.off('new-message');
        socket.off('user-typing');
        socket.off('message-status-updated');
        socket.off('user-online');
      };
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-main">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <ChatHeader />
        <MessageList />
        <MessageInput />
      </div>
    </div>
  );
}
