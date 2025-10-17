'use client';

import { useState } from 'react';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import { BsThreeDotsVertical, BsSearch, BsPhone, BsCamera } from 'react-icons/bs';
import { format } from 'date-fns';

export default function ChatHeader() {
  const { selectedChat } = useChatStore();
  const { user } = useAuthStore();
  const [showMenu, setShowMenu] = useState(false);

  if (!selectedChat) {
    return null;
  }

  const getChatName = () => {
    if (selectedChat.isGroupChat) {
      return selectedChat.chatName || 'Group Chat';
    }
    const otherParticipant = selectedChat.participants.find(p => p._id !== user?._id);
    return otherParticipant?.name || 'Unknown';
  };

  const getChatAvatar = () => {
    if (selectedChat.isGroupChat && selectedChat.chatAvatar) {
      return selectedChat.chatAvatar;
    }
    if (!selectedChat.isGroupChat) {
      const otherParticipant = selectedChat.participants.find(p => p._id !== user?._id);
      return otherParticipant?.avatar;
    }
    return null;
  };

  const getOnlineStatus = () => {
    if (selectedChat.isGroupChat) {
      return `${selectedChat.participants.length} participants`;
    }
    const otherParticipant = selectedChat.participants.find(p => p._id !== user?._id);
    if (otherParticipant?.isOnline) {
      return 'online';
    }
    if (otherParticipant?.lastSeen) {
      return `last seen ${format(new Date(otherParticipant.lastSeen), 'HH:mm')}`;
    }
    return 'offline';
  };

  return (
    <div className="bg-bg-panel border-b border-border-main px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center flex-1 min-w-0">
          {getChatAvatar() ? (
            <img
              src={`${process.env.NEXT_PUBLIC_API_URL}${getChatAvatar()}`}
              alt={getChatName()}
              className="w-10 h-10 rounded-full object-cover cursor-pointer"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-bg-hover flex items-center justify-center text-lg font-semibold cursor-pointer">
              {getChatName().charAt(0).toUpperCase()}
            </div>
          )}

          <div className="ml-4 flex-1 min-w-0">
            <h3 className="font-semibold text-text-primary truncate">{getChatName()}</h3>
            <p className="text-xs text-text-secondary">{getOnlineStatus()}</p>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <button className="text-text-secondary hover:text-text-primary transition-colors">
            <BsCamera size={20} />
          </button>
          <button className="text-text-secondary hover:text-text-primary transition-colors">
            <BsPhone size={20} />
          </button>
          <button className="text-text-secondary hover:text-text-primary transition-colors">
            <BsSearch size={20} />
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
                  <button className="w-full text-left px-4 py-3 hover:bg-bg-hover transition-colors text-sm">
                    Contact info
                  </button>
                  <button className="w-full text-left px-4 py-3 hover:bg-bg-hover transition-colors text-sm">
                    Select messages
                  </button>
                  <button className="w-full text-left px-4 py-3 hover:bg-bg-hover transition-colors text-sm">
                    Mute notifications
                  </button>
                  <button className="w-full text-left px-4 py-3 hover:bg-bg-hover transition-colors text-sm">
                    Clear messages
                  </button>
                  <button className="w-full text-left px-4 py-3 hover:bg-bg-hover transition-colors text-sm text-red-500">
                    Delete chat
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
