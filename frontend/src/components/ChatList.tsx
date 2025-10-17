'use client';

import { useEffect } from 'react';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import { Chat } from '@/types';
import { format, isToday, isYesterday } from 'date-fns';
import { BsCheck, BsCheckAll } from 'react-icons/bs';

export default function ChatList() {
  const { chats, selectedChat, selectChat, fetchChats } = useChatStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchChats();
  }, []);

  const formatTime = (date: Date | undefined) => {
    if (!date) return '';
    const messageDate = new Date(date);
    
    if (isToday(messageDate)) {
      return format(messageDate, 'HH:mm');
    } else if (isYesterday(messageDate)) {
      return 'Yesterday';
    } else {
      return format(messageDate, 'dd/MM/yyyy');
    }
  };

  const getChatName = (chat: Chat) => {
    if (chat.isGroupChat) {
      return chat.chatName || 'Group Chat';
    }
    const otherParticipant = chat.participants.find(p => p._id !== user?._id);
    return otherParticipant?.name || 'Unknown';
  };

  const getChatAvatar = (chat: Chat) => {
    if (chat.isGroupChat && chat.chatAvatar) {
      return chat.chatAvatar;
    }
    if (!chat.isGroupChat) {
      const otherParticipant = chat.participants.find(p => p._id !== user?._id);
      return otherParticipant?.avatar;
    }
    return null;
  };

  const getLastMessagePreview = (chat: Chat) => {
    if (!chat.lastMessage) return 'No messages yet';
    
    const message = chat.lastMessage;
    const isOwnMessage = typeof message.sender === 'object' && message.sender._id === user?._id;
    const prefix = isOwnMessage ? 'You: ' : '';

    if (message.messageType === 'image') return `${prefix}📷 Photo`;
    if (message.messageType === 'video') return `${prefix}🎥 Video`;
    if (message.messageType === 'audio') return `${prefix}🎵 Audio`;
    if (message.messageType === 'voice') return `${prefix}🎤 Voice message`;
    if (message.messageType === 'document') return `${prefix}📄 Document`;
    
    return `${prefix}${message.content}`;
  };

  const getMessageStatus = (chat: Chat) => {
    if (!chat.lastMessage) return null;
    const message = chat.lastMessage;
    const isOwnMessage = typeof message.sender === 'object' && message.sender._id === user?._id;
    
    if (!isOwnMessage) return null;

    if (message.status === 'read') {
      return <BsCheckAll className="text-blue-400" size={18} />;
    } else if (message.status === 'delivered') {
      return <BsCheckAll className="text-text-secondary" size={18} />;
    } else {
      return <BsCheck className="text-text-secondary" size={18} />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {chats.length === 0 ? (
        <div className="flex items-center justify-center h-full text-text-secondary">
          <p>No chats yet. Start a new conversation!</p>
        </div>
      ) : (
        chats.map((chat) => (
          <div
            key={chat._id}
            onClick={() => selectChat(chat)}
            className={`flex items-center px-4 py-3 cursor-pointer hover:bg-bg-hover transition-colors ${
              selectedChat?._id === chat._id ? 'bg-bg-hover' : ''
            }`}
          >
            <div className="relative">
              {getChatAvatar(chat) ? (
                <img
                  src={`${process.env.NEXT_PUBLIC_API_URL}${getChatAvatar(chat)}`}
                  alt={getChatName(chat)}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-bg-hover flex items-center justify-center text-xl font-semibold">
                  {getChatName(chat).charAt(0).toUpperCase()}
                </div>
              )}
              {!chat.isGroupChat && chat.participants.find(p => p._id !== user?._id)?.isOnline && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-bg-panel"></div>
              )}
            </div>

            <div className="flex-1 ml-4 border-b border-border-main pb-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-text-primary">{getChatName(chat)}</h3>
                <span className="text-xs text-text-secondary">
                  {formatTime(chat.lastMessageTime)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1 flex-1 min-w-0">
                  {getMessageStatus(chat)}
                  <p className="text-sm text-text-secondary truncate">
                    {getLastMessagePreview(chat)}
                  </p>
                </div>
                {chat.unreadCount && chat.unreadCount.get(user?._id || '') ? (
                  <span className="ml-2 bg-primary text-white text-xs font-semibold px-2 py-1 rounded-full">
                    {chat.unreadCount.get(user?._id || '')}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
