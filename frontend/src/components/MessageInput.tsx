'use client';

import { useState, useRef } from 'react';
import { useChatStore } from '@/store/chatStore';
import { socketService } from '@/lib/socket';
import { BsEmojiSmile, BsPaperclip, BsMic, BsSend } from 'react-icons/bs';
import EmojiPicker from 'emoji-picker-react';

export default function MessageInput() {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { selectedChat } = useChatStore();

  const handleEmojiClick = (emojiData: any) => {
    setMessage((prev) => prev + emojiData.emoji);
  };

  const handleTyping = (value: string) => {
    setMessage(value);

    if (!isTyping && value.length > 0) {
      setIsTyping(true);
      socketService.emit('typing', {
        chatId: selectedChat?._id,
        isTyping: true,
      });
    } else if (isTyping && value.length === 0) {
      setIsTyping(false);
      socketService.emit('typing', {
        chatId: selectedChat?._id,
        isTyping: false,
      });
    }
  };

  const handleSendMessage = () => {
    if (!message.trim() || !selectedChat) return;

    socketService.emit('send-message', {
      chatId: selectedChat._id,
      content: message.trim(),
      messageType: 'text',
    });

    setMessage('');
    setIsTyping(false);
    socketService.emit('typing', {
      chatId: selectedChat._id,
      isTyping: false,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedChat) return;

    const formData = new FormData();
    formData.append('media', file);
    formData.append('chatId', selectedChat._id);

    let messageType = 'document';
    if (file.type.startsWith('image/')) messageType = 'image';
    else if (file.type.startsWith('video/')) messageType = 'video';
    else if (file.type.startsWith('audio/')) messageType = 'audio';

    formData.append('messageType', messageType);

    // In a real implementation, you'd upload via API
    // For now, we'll just notify
    console.log('File selected:', file.name);
  };

  if (!selectedChat) {
    return null;
  }

  return (
    <div className="bg-bg-panel border-t border-border-main px-4 py-3">
      <div className="flex items-center space-x-3">
        <div className="relative">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            <BsEmojiSmile size={24} />
          </button>
          
          {showEmojiPicker && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowEmojiPicker(false)}
              ></div>
              <div className="absolute bottom-full mb-2 z-20">
                <EmojiPicker
                  onEmojiClick={handleEmojiClick}
                  theme="dark"
                  searchPlaceholder="Search emoji..."
                  width={350}
                  height={400}
                />
              </div>
            </>
          )}
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-text-secondary hover:text-text-primary transition-colors"
        >
          <BsPaperclip size={24} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileSelect}
        />

        <div className="flex-1">
          <input
            type="text"
            value={message}
            onChange={(e) => handleTyping(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message"
            className="w-full bg-bg-hover text-text-primary px-4 py-2 rounded-lg focus:outline-none"
          />
        </div>

        {message.trim() ? (
          <button
            onClick={handleSendMessage}
            className="text-primary hover:text-primary-dark transition-colors"
          >
            <BsSend size={24} />
          </button>
        ) : (
          <button className="text-text-secondary hover:text-text-primary transition-colors">
            <BsMic size={24} />
          </button>
        )}
      </div>
    </div>
  );
}
