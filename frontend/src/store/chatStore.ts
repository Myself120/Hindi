import { create } from 'zustand';
import { Chat, Message } from '@/types';
import { chatAPI, messageAPI } from '@/lib/api';

interface ChatState {
  chats: Chat[];
  selectedChat: Chat | null;
  messages: Message[];
  isLoadingChats: boolean;
  isLoadingMessages: boolean;
  typingUsers: Map<string, string[]>;
  
  fetchChats: () => Promise<void>;
  selectChat: (chat: Chat) => void;
  fetchMessages: (chatId: string) => Promise<void>;
  addMessage: (message: Message) => void;
  updateMessage: (message: Message) => void;
  setTyping: (chatId: string, userId: string, isTyping: boolean) => void;
  updateChatLastMessage: (chatId: string, message: Message) => void;
  archiveChat: (chatId: string) => Promise<void>;
  muteChat: (chatId: string) => Promise<void>;
  pinChat: (chatId: string) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  selectedChat: null,
  messages: [],
  isLoadingChats: false,
  isLoadingMessages: false,
  typingUsers: new Map(),

  fetchChats: async () => {
    set({ isLoadingChats: true });
    try {
      const response = await chatAPI.getChats();
      set({ chats: response.data });
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      set({ isLoadingChats: false });
    }
  },

  selectChat: (chat) => {
    set({ selectedChat: chat, messages: [] });
    get().fetchMessages(chat._id);
  },

  fetchMessages: async (chatId) => {
    set({ isLoadingMessages: true });
    try {
      const response = await messageAPI.getMessages(chatId);
      set({ messages: response.data });
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      set({ isLoadingMessages: false });
    }
  },

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
    get().updateChatLastMessage(message.chat, message);
  },

  updateMessage: (message) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m._id === message._id ? message : m
      ),
    }));
  },

  setTyping: (chatId, userId, isTyping) => {
    set((state) => {
      const newTypingUsers = new Map(state.typingUsers);
      const chatTyping = newTypingUsers.get(chatId) || [];
      
      if (isTyping && !chatTyping.includes(userId)) {
        newTypingUsers.set(chatId, [...chatTyping, userId]);
      } else if (!isTyping) {
        newTypingUsers.set(chatId, chatTyping.filter(id => id !== userId));
      }
      
      return { typingUsers: newTypingUsers };
    });
  },

  updateChatLastMessage: (chatId, message) => {
    set((state) => ({
      chats: state.chats.map((chat) =>
        chat._id === chatId
          ? { ...chat, lastMessage: message, lastMessageTime: message.createdAt }
          : chat
      ).sort((a, b) => {
        const timeA = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0;
        const timeB = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0;
        return timeB - timeA;
      }),
    }));
  },

  archiveChat: async (chatId) => {
    try {
      await chatAPI.archiveChat(chatId);
      await get().fetchChats();
    } catch (error) {
      console.error('Error archiving chat:', error);
    }
  },

  muteChat: async (chatId) => {
    try {
      await chatAPI.muteChat(chatId);
      await get().fetchChats();
    } catch (error) {
      console.error('Error muting chat:', error);
    }
  },

  pinChat: async (chatId) => {
    try {
      await chatAPI.pinChat(chatId);
      await get().fetchChats();
    } catch (error) {
      console.error('Error pinning chat:', error);
    }
  },
}));
