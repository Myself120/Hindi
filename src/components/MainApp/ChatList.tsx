import React, { useState, useEffect } from 'react';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { Chat, Contact } from '../../types';
import { formatDistanceToNow } from 'date-fns';
import { IoIosMore, IoIosPin, IoIosArchive, IoIosTrash, IoIosVolumeOff } from 'react-icons/io';
import { BsThreeDotsVertical } from 'react-icons/bs';
import ContactList from './ContactList';
import './ChatList.css';

interface ChatListProps {
  searchQuery: string;
  showNewChat: boolean;
  onNewChat: (contact: Contact) => void;
  onCloseNewChat: () => void;
}

const ChatList: React.FC<ChatListProps> = ({ 
  searchQuery, 
  showNewChat, 
  onNewChat, 
  onCloseNewChat 
}) => {
  const { chats, activeChat, setActiveChat, unreadCounts, clearUnreadCount } = useChatStore();
  const { user } = useAuthStore();
  const [filteredChats, setFilteredChats] = useState<Chat[]>([]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredChats(chats);
    } else {
      const filtered = chats.filter(chat => {
        const searchLower = searchQuery.toLowerCase();
        if (chat.type === 'private') {
          const otherParticipant = chat.participants.find(p => p._id !== user?._id);
          return otherParticipant?.username.toLowerCase().includes(searchLower) ||
                 otherParticipant?.email.toLowerCase().includes(searchLower);
        } else {
          return chat.name?.toLowerCase().includes(searchLower);
        }
      });
      setFilteredChats(filtered);
    }
  }, [chats, searchQuery, user]);

  const handleChatClick = (chat: Chat) => {
    setActiveChat(chat);
    clearUnreadCount(chat._id);
  };

  const getChatName = (chat: Chat) => {
    if (chat.type === 'group') {
      return chat.name || 'Group Chat';
    } else {
      const otherParticipant = chat.participants.find(p => p._id !== user?._id);
      return otherParticipant?.username || 'Unknown User';
    }
  };

  const getLastMessagePreview = (chat: Chat) => {
    if (!chat.lastMessage) return 'No messages yet';
    
    const { content, type, senderId } = chat.lastMessage;
    const isOwnMessage = senderId === user?._id;
    const prefix = isOwnMessage ? 'You: ' : '';
    
    switch (type) {
      case 'image':
        return `${prefix}📷 Image`;
      case 'video':
        return `${prefix}🎥 Video`;
      case 'audio':
        return `${prefix}🎵 Audio`;
      case 'document':
        return `${prefix}📄 Document`;
      case 'location':
        return `${prefix}📍 Location`;
      default:
        return `${prefix}${content}`;
    }
  };

  const getChatAvatar = (chat: Chat) => {
    if (chat.type === 'group') {
      // For group chats, show first letter of group name
      return (
        <div className="chat-avatar group">
          {chat.name?.charAt(0).toUpperCase() || 'G'}
        </div>
      );
    } else {
      const otherParticipant = chat.participants.find(p => p._id !== user?._id);
      if (otherParticipant?.profilePicture) {
        return (
          <div className="chat-avatar">
            <img src={otherParticipant.profilePicture} alt={otherParticipant.username} />
          </div>
        );
      } else {
        return (
          <div className="chat-avatar">
            {otherParticipant?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
        );
      }
    }
  };

  if (showNewChat) {
    return (
      <ContactList 
        onContactSelect={onNewChat}
        onClose={onCloseNewChat}
      />
    );
  }

  return (
    <div className="chat-list">
      {filteredChats.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <h3>No chats yet</h3>
          <p>Start a conversation by selecting a contact</p>
        </div>
      ) : (
        <div className="chat-items">
          {filteredChats.map((chat) => (
            <div
              key={chat._id}
              className={`chat-item ${activeChat?._id === chat._id ? 'active' : ''}`}
              onClick={() => handleChatClick(chat)}
            >
              <div className="chat-avatar-container">
                {getChatAvatar(chat)}
                {chat.type === 'private' && (
                  <div className={`online-indicator ${chat.participants.find(p => p._id !== user?._id)?.isOnline ? 'online' : ''}`} />
                )}
              </div>
              
              <div className="chat-content">
                <div className="chat-header">
                  <h4 className="chat-name">{getChatName(chat)}</h4>
                  <div className="chat-meta">
                    {chat.lastMessageAt && (
                      <span className="chat-time">
                        {formatDistanceToNow(new Date(chat.lastMessageAt), { addSuffix: true })}
                      </span>
                    )}
                    <button className="chat-menu-btn">
                      <BsThreeDotsVertical size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="chat-preview">
                  <p className="chat-message">{getLastMessagePreview(chat)}</p>
                  <div className="chat-badges">
                    {unreadCounts[chat._id] > 0 && (
                      <span className="unread-badge">
                        {unreadCounts[chat._id] > 99 ? '99+' : unreadCounts[chat._id]}
                      </span>
                    )}
                    {chat.isMuted && (
                      <IoIosVolumeOff className="muted-icon" size={16} />
                    )}
                    {chat.isArchived && (
                      <IoIosArchive className="archived-icon" size={16} />
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatList;