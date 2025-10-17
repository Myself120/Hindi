'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import ChatList from './ChatList';
import { 
  BsThreeDotsVertical, 
  BsChatDots, 
  BsCircleFill, 
  BsTelephone,
  BsGear,
  BsPlusLg,
  BsSearch
} from 'react-icons/bs';

export default function Sidebar() {
  const [activeTab, setActiveTab] = useState<'chats' | 'status' | 'calls'>('chats');
  const [showMenu, setShowMenu] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <div className="w-full md:w-96 h-screen bg-bg-panel flex flex-col border-r border-border-main">
      {/* Header */}
      <div className="bg-bg-panel px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {user?.avatar ? (
            <img
              src={`${process.env.NEXT_PUBLIC_API_URL}${user.avatar}`}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover cursor-pointer"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-bg-hover flex items-center justify-center text-lg font-semibold cursor-pointer">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setActiveTab('status')}
            className={`transition-colors ${
              activeTab === 'status' ? 'text-primary' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <BsCircleFill size={20} />
          </button>
          <button
            onClick={() => setShowNewChatModal(true)}
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            <BsChatDots size={20} />
          </button>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <BsThreeDotsVertical size={20} />
            </button>
            
            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                ></div>
                <div className="absolute right-0 mt-2 w-48 bg-bg-panel rounded-lg shadow-xl z-20 overflow-hidden">
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      // Navigate to profile
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-bg-hover transition-colors text-sm flex items-center space-x-3"
                  >
                    <BsGear />
                    <span>Settings</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 hover:bg-bg-hover transition-colors text-sm text-red-500"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-bg-panel px-4 py-2 flex space-x-4 border-b border-border-main">
        <button
          onClick={() => setActiveTab('chats')}
          className={`pb-2 font-semibold transition-colors border-b-2 ${
            activeTab === 'chats'
              ? 'text-primary border-primary'
              : 'text-text-secondary border-transparent hover:text-text-primary'
          }`}
        >
          Chats
        </button>
        <button
          onClick={() => setActiveTab('status')}
          className={`pb-2 font-semibold transition-colors border-b-2 ${
            activeTab === 'status'
              ? 'text-primary border-primary'
              : 'text-text-secondary border-transparent hover:text-text-primary'
          }`}
        >
          Status
        </button>
        <button
          onClick={() => setActiveTab('calls')}
          className={`pb-2 font-semibold transition-colors border-b-2 ${
            activeTab === 'calls'
              ? 'text-primary border-primary'
              : 'text-text-secondary border-transparent hover:text-text-primary'
          }`}
        >
          Calls
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-2">
        <div className="bg-bg-hover rounded-lg flex items-center px-3 py-2">
          <BsSearch className="text-text-secondary" />
          <input
            type="text"
            placeholder="Search or start new chat"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 ml-3 bg-transparent focus:outline-none text-text-primary placeholder-text-secondary"
          />
        </div>
      </div>

      {/* Content */}
      {activeTab === 'chats' && <ChatList />}
      {activeTab === 'status' && (
        <div className="flex-1 flex items-center justify-center text-text-secondary">
          <div className="text-center">
            <BsCircleFill size={64} className="mx-auto mb-4 opacity-20" />
            <p>No status updates</p>
            <button className="mt-4 bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded-full transition-colors">
              Add Status
            </button>
          </div>
        </div>
      )}
      {activeTab === 'calls' && (
        <div className="flex-1 flex items-center justify-center text-text-secondary">
          <div className="text-center">
            <BsTelephone size={64} className="mx-auto mb-4 opacity-20" />
            <p>No calls yet</p>
          </div>
        </div>
      )}

      {/* New Chat Button */}
      {activeTab === 'chats' && (
        <button
          onClick={() => setShowNewChatModal(true)}
          className="absolute bottom-6 right-6 w-14 h-14 bg-primary hover:bg-primary-dark rounded-full flex items-center justify-center shadow-lg transition-colors"
        >
          <BsPlusLg size={24} className="text-white" />
        </button>
      )}
    </div>
  );
}
