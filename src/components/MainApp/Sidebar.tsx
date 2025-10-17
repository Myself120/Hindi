import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useChatStore } from '../../store/chatStore';
import { Chat, Contact } from '../../types';
import { IoIosSearch, IoIosMore, IoIosAdd, IoIosChatbubbles, IoIosCall, IoIosSettings, IoIosArchive, IoIosStar } from 'react-icons/io';
import { BsThreeDotsVertical } from 'react-icons/bs';
import ChatList from './ChatList';
import ContactList from './ContactList';
import StatusList from './StatusList';
import Settings from './Settings';
import './Sidebar.css';

interface SidebarProps {
  socket: any;
}

const Sidebar: React.FC<SidebarProps> = ({ socket }) => {
  const { user } = useAuthStore();
  const { activeChat, setActiveChat } = useChatStore();
  const [activeTab, setActiveTab] = useState<'chats' | 'status' | 'calls' | 'settings'>('chats');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);

  const handleTabChange = (tab: 'chats' | 'status' | 'calls' | 'settings') => {
    setActiveTab(tab);
    if (tab !== 'chats') {
      setActiveChat(null);
    }
  };

  const handleNewChat = (contact: Contact) => {
    // Create or find existing chat with this contact
    const existingChat = useChatStore.getState().chats.find(
      chat => chat.type === 'private' && chat.participants.some(p => p._id === contact.user._id)
    );

    if (existingChat) {
      setActiveChat(existingChat);
    } else {
      // Create new chat
      const newChat: Chat = {
        _id: `temp_${Date.now()}`,
        type: 'private',
        participants: [user!, contact.user],
        isArchived: false,
        isMuted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      useChatStore.getState().addChat(newChat);
      setActiveChat(newChat);
    }
    setShowNewChat(false);
  };

  return (
    <div className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="user-profile">
          <div className="profile-picture">
            {user?.profilePicture ? (
              <img src={user.profilePicture} alt={user.username} />
            ) : (
              <div className="profile-initial">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="user-info">
            <h3>{user?.username}</h3>
            <p className="user-status">{user?.status || 'Hey there! I am using WhatsApp'}</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="action-btn">
            <IoIosArchive size={20} />
          </button>
          <button className="action-btn">
            <IoIosStar size={20} />
          </button>
          <button className="action-btn">
            <BsThreeDotsVertical size={20} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="search-container">
        <div className="search-box">
          <IoIosSearch className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search or start new chat"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button 
          className="new-chat-btn"
          onClick={() => setShowNewChat(!showNewChat)}
        >
          <IoIosAdd size={20} />
        </button>
      </div>

      {/* Tabs */}
      <div className="sidebar-tabs">
        <button
          className={`tab ${activeTab === 'chats' ? 'active' : ''}`}
          onClick={() => handleTabChange('chats')}
        >
          <IoIosChatbubbles size={20} />
          <span>Chats</span>
        </button>
        <button
          className={`tab ${activeTab === 'status' ? 'active' : ''}`}
          onClick={() => handleTabChange('status')}
        >
          <IoIosCall size={20} />
          <span>Status</span>
        </button>
        <button
          className={`tab ${activeTab === 'calls' ? 'active' : ''}`}
          onClick={() => handleTabChange('calls')}
        >
          <IoIosCall size={20} />
          <span>Calls</span>
        </button>
        <button
          className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => handleTabChange('settings')}
        >
          <IoIosSettings size={20} />
          <span>Settings</span>
        </button>
      </div>

      {/* Content */}
      <div className="sidebar-content">
        {activeTab === 'chats' && (
          <ChatList 
            searchQuery={searchQuery}
            showNewChat={showNewChat}
            onNewChat={handleNewChat}
            onCloseNewChat={() => setShowNewChat(false)}
          />
        )}
        {activeTab === 'status' && <StatusList />}
        {activeTab === 'calls' && <div className="calls-placeholder">Calls feature coming soon</div>}
        {activeTab === 'settings' && <Settings />}
      </div>
    </div>
  );
};

export default Sidebar;