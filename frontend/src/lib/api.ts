import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
};

// Users
export const userAPI = {
  updateProfile: (data: FormData) => api.put('/users/profile', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updatePrivacy: (data: any) => api.put('/users/privacy', data),
  searchUsers: (query: string) => api.get(`/users/search?query=${query}`),
  getUser: (userId: string) => api.get(`/users/${userId}`),
  addContact: (userId: string) => api.post(`/users/contacts/${userId}`),
  getContacts: () => api.get('/users/contacts/list'),
  blockUser: (userId: string) => api.post(`/users/block/${userId}`),
  unblockUser: (userId: string) => api.delete(`/users/block/${userId}`),
};

// Chats
export const chatAPI = {
  getChats: () => api.get('/chats'),
  createDirectChat: (userId: string) => api.post(`/chats/direct/${userId}`),
  createGroupChat: (data: FormData) => api.post('/chats/group', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateChat: (chatId: string, data: FormData) => api.put(`/chats/${chatId}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  addParticipants: (chatId: string, participantIds: string[]) => 
    api.post(`/chats/${chatId}/participants`, { participantIds }),
  removeParticipant: (chatId: string, userId: string) => 
    api.delete(`/chats/${chatId}/participants/${userId}`),
  makeAdmin: (chatId: string, userId: string) => 
    api.post(`/chats/${chatId}/admins/${userId}`),
  archiveChat: (chatId: string) => api.post(`/chats/${chatId}/archive`),
  unarchiveChat: (chatId: string) => api.delete(`/chats/${chatId}/archive`),
  muteChat: (chatId: string) => api.post(`/chats/${chatId}/mute`),
  unmuteChat: (chatId: string) => api.delete(`/chats/${chatId}/mute`),
  pinChat: (chatId: string) => api.post(`/chats/${chatId}/pin`),
  unpinChat: (chatId: string) => api.delete(`/chats/${chatId}/pin`),
  setDisappearingMessages: (chatId: string, time: number) => 
    api.put(`/chats/${chatId}/disappearing`, { time }),
};

// Messages
export const messageAPI = {
  getMessages: (chatId: string, limit = 50, skip = 0) => 
    api.get(`/messages/${chatId}?limit=${limit}&skip=${skip}`),
  sendMessage: (data: FormData) => api.post('/messages', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteMessage: (messageId: string, deleteForEveryone = false) => 
    api.delete(`/messages/${messageId}?deleteForEveryone=${deleteForEveryone}`),
  starMessage: (messageId: string) => api.post(`/messages/${messageId}/star`),
  unstarMessage: (messageId: string) => api.delete(`/messages/${messageId}/star`),
  getStarredMessages: () => api.get('/messages/starred/all'),
  addReaction: (messageId: string, emoji: string) => 
    api.post(`/messages/${messageId}/reaction`, { emoji }),
  removeReaction: (messageId: string) => api.delete(`/messages/${messageId}/reaction`),
  searchMessages: (chatId: string, query: string) => 
    api.get(`/messages/search/${chatId}?query=${query}`),
};

// Status
export const statusAPI = {
  createStatus: (data: FormData) => api.post('/status', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getStatuses: () => api.get('/status'),
  getMyStatuses: () => api.get('/status/my'),
  viewStatus: (statusId: string) => api.post(`/status/${statusId}/view`),
  deleteStatus: (statusId: string) => api.delete(`/status/${statusId}`),
};

// Calls
export const callAPI = {
  getCallHistory: () => api.get('/calls'),
  createCall: (receiver: string, callType: string) => 
    api.post('/calls', { receiver, callType }),
  updateCallStatus: (callId: string, data: any) => api.put(`/calls/${callId}`, data),
};

export default api;
