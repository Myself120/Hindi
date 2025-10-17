import { create } from 'zustand';
import { Message, Chat, Contact } from '../types';

interface ChatState {
  chats: Chat[];
  activeChat: Chat | null;
  contacts: Contact[];
  messages: { [chatId: string]: Message[] };
  unreadCounts: { [chatId: string]: number };
  isTyping: { [chatId: string]: string[] };
  onlineUsers: string[];
  
  // Actions
  setChats: (chats: Chat[]) => void;
  addChat: (chat: Chat) => void;
  updateChat: (chatId: string, updates: Partial<Chat>) => void;
  setActiveChat: (chat: Chat | null) => void;
  setContacts: (contacts: Contact[]) => void;
  addContact: (contact: Contact) => void;
  setMessages: (chatId: string, messages: Message[]) => void;
  addMessage: (chatId: string, message: Message) => void;
  updateMessage: (chatId: string, messageId: string, updates: Partial<Message>) => void;
  setUnreadCount: (chatId: string, count: number) => void;
  incrementUnreadCount: (chatId: string) => void;
  clearUnreadCount: (chatId: string) => void;
  setTyping: (chatId: string, userId: string, isTyping: boolean) => void;
  setOnlineUsers: (userIds: string[]) => void;
  addOnlineUser: (userId: string) => void;
  removeOnlineUser: (userId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  activeChat: null,
  contacts: [],
  messages: {},
  unreadCounts: {},
  isTyping: {},
  onlineUsers: [],

  setChats: (chats) => set({ chats }),
  
  addChat: (chat) => set((state) => ({
    chats: [chat, ...state.chats.filter(c => c._id !== chat._id)]
  })),
  
  updateChat: (chatId, updates) => set((state) => ({
    chats: state.chats.map(chat => 
      chat._id === chatId ? { ...chat, ...updates } : chat
    ),
    activeChat: state.activeChat?._id === chatId 
      ? { ...state.activeChat, ...updates }
      : state.activeChat
  })),
  
  setActiveChat: (chat) => set({ activeChat: chat }),
  
  setContacts: (contacts) => set({ contacts }),
  
  addContact: (contact) => set((state) => ({
    contacts: [contact, ...state.contacts.filter(c => c._id !== contact._id)]
  })),
  
  setMessages: (chatId, messages) => set((state) => ({
    messages: { ...state.messages, [chatId]: messages }
  })),
  
  addMessage: (chatId, message) => set((state) => ({
    messages: {
      ...state.messages,
      [chatId]: [...(state.messages[chatId] || []), message]
    }
  })),
  
  updateMessage: (chatId, messageId, updates) => set((state) => ({
    messages: {
      ...state.messages,
      [chatId]: (state.messages[chatId] || []).map(msg =>
        msg._id === messageId ? { ...msg, ...updates } : msg
      )
    }
  })),
  
  setUnreadCount: (chatId, count) => set((state) => ({
    unreadCounts: { ...state.unreadCounts, [chatId]: count }
  })),
  
  incrementUnreadCount: (chatId) => set((state) => ({
    unreadCounts: {
      ...state.unreadCounts,
      [chatId]: (state.unreadCounts[chatId] || 0) + 1
    }
  })),
  
  clearUnreadCount: (chatId) => set((state) => ({
    unreadCounts: { ...state.unreadCounts, [chatId]: 0 }
  })),
  
  setTyping: (chatId, userId, isTyping) => set((state) => {
    const currentTyping = state.isTyping[chatId] || [];
    const newTyping = isTyping
      ? [...currentTyping.filter(id => id !== userId), userId]
      : currentTyping.filter(id => id !== userId);
    
    return {
      isTyping: {
        ...state.isTyping,
        [chatId]: newTyping
      }
    };
  }),
  
  setOnlineUsers: (userIds) => set({ onlineUsers: userIds }),
  
  addOnlineUser: (userId) => set((state) => ({
    onlineUsers: [...new Set([...state.onlineUsers, userId])]
  })),
  
  removeOnlineUser: (userId) => set((state) => ({
    onlineUsers: state.onlineUsers.filter(id => id !== userId)
  })),
}));