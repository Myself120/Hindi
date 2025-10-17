import React, { useState, useEffect, useRef } from 'react';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { Message } from '../../types';
import { 
  IoIosArrowBack, 
  IoIosCall, 
  IoIosVideocam, 
  IoIosSearch, 
  IoIosMore,
  IoIosSend,
  IoIosAttach,
  IoIosMic,
  IoIosEmoji,
  IoIosImage,
  IoIosDocument,
  IoIosLocation,
  IoIosContact
} from 'react-icons/io';
import { BsThreeDotsVertical } from 'react-icons/bs';
import MessageBubble from './MessageBubble';
import EmojiPicker from './EmojiPicker';
import VoiceRecorder from './VoiceRecorder';
import FileUpload from './FileUpload';
import './ChatArea.css';

interface ChatAreaProps {
  socket: any;
}

const ChatArea: React.FC<ChatAreaProps> = ({ socket }) => {
  const { activeChat, messages, addMessage, setTyping, isTyping } = useChatStore();
  const { user } = useAuthStore();
  const [messageText, setMessageText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [isTypingText, setIsTypingText] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const chatMessages = activeChat ? messages[activeChat._id] || [] : [];

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  useEffect(() => {
    if (activeChat && socket) {
      // Join chat room
      socket.emit('joinChat', activeChat._id);
      
      // Load messages for this chat
      loadMessages(activeChat._id);
    }

    return () => {
      if (activeChat && socket) {
        socket.emit('leaveChat', activeChat._id);
      }
    };
  }, [activeChat, socket]);

  useEffect(() => {
    if (socket) {
      socket.on('messageReceived', (message: Message) => {
        addMessage(message.chatId, message);
      });

      socket.on('typing', (data: { chatId: string; userId: string; isTyping: boolean }) => {
        setTyping(data.chatId, data.userId, data.isTyping);
      });

      return () => {
        socket.off('messageReceived');
        socket.off('typing');
      };
    }
  }, [socket, addMessage, setTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async (chatId: string) => {
    try {
      const response = await fetch(`/api/chats/${chatId}/messages`, {
        headers: {
          Authorization: `Bearer ${useAuthStore.getState().token}`,
        },
      });

      if (response.ok) {
        const messagesData = await response.json();
        useChatStore.getState().setMessages(chatId, messagesData);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !activeChat || !socket) return;

    const message: Message = {
      _id: `temp_${Date.now()}`,
      chatId: activeChat._id,
      senderId: user!._id,
      content: messageText.trim(),
      type: 'text',
      timestamp: new Date(),
      status: 'sending',
    };

    // Add message optimistically
    addMessage(activeChat._id, message);
    setMessageText('');

    // Send to server
    socket.emit('sendMessage', message);

    // Stop typing indicator
    if (isTypingText) {
      socket.emit('typing', { chatId: activeChat._id, isTyping: false });
      setIsTypingText(false);
    }
  };

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageText(e.target.value);

    if (!activeChat || !socket) return;

    if (!isTypingText && e.target.value.trim()) {
      setIsTypingText(true);
      socket.emit('typing', { chatId: activeChat._id, isTyping: true });
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      if (isTypingText) {
        socket.emit('typing', { chatId: activeChat._id, isTyping: false });
        setIsTypingText(false);
      }
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getChatName = () => {
    if (!activeChat) return '';
    
    if (activeChat.type === 'group') {
      return activeChat.name || 'Group Chat';
    } else {
      const otherParticipant = activeChat.participants.find(p => p._id !== user?._id);
      return otherParticipant?.username || 'Unknown User';
    }
  };

  const getChatAvatar = () => {
    if (!activeChat) return null;
    
    if (activeChat.type === 'group') {
      return (
        <div className="chat-header-avatar group">
          {activeChat.name?.charAt(0).toUpperCase() || 'G'}
        </div>
      );
    } else {
      const otherParticipant = activeChat.participants.find(p => p._id !== user?._id);
      if (otherParticipant?.profilePicture) {
        return (
          <div className="chat-header-avatar">
            <img src={otherParticipant.profilePicture} alt={otherParticipant.username} />
          </div>
        );
      } else {
        return (
          <div className="chat-header-avatar">
            {otherParticipant?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
        );
      }
    }
  };

  const getTypingIndicator = () => {
    if (!activeChat) return null;
    
    const typingUsers = isTyping[activeChat._id] || [];
    const otherTypingUsers = typingUsers.filter(userId => userId !== user?._id);
    
    if (otherTypingUsers.length === 0) return null;
    
    return (
      <div className="typing-indicator">
        <div className="typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <span className="typing-text">
          {otherTypingUsers.length === 1 ? 'Someone is typing...' : 'Multiple people are typing...'}
        </span>
      </div>
    );
  };

  if (!activeChat) {
    return (
      <div className="chat-area-empty">
        <div className="empty-content">
          <div className="empty-icon">💬</div>
          <h2>WhatsApp Web</h2>
          <p>Select a chat to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-area">
      {/* Chat Header */}
      <div className="chat-header">
        <div className="chat-header-left">
          <button className="back-btn">
            <IoIosArrowBack size={20} />
          </button>
          {getChatAvatar()}
          <div className="chat-header-info">
            <h3 className="chat-name">{getChatName()}</h3>
            <p className="chat-status">
              {activeChat.type === 'private' 
                ? activeChat.participants.find(p => p._id !== user?._id)?.isOnline 
                  ? 'Online' 
                  : 'Last seen recently'
                : `${activeChat.participants.length} participants`
              }
            </p>
          </div>
        </div>
        
        <div className="chat-header-actions">
          <button className="header-action-btn">
            <IoIosCall size={20} />
          </button>
          <button className="header-action-btn">
            <IoIosVideocam size={20} />
          </button>
          <button className="header-action-btn">
            <IoIosSearch size={20} />
          </button>
          <button className="header-action-btn">
            <BsThreeDotsVertical size={20} />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="messages-area">
        <div className="messages-container">
          {chatMessages.map((message) => (
            <MessageBubble
              key={message._id}
              message={message}
              isOwn={message.senderId === user?._id}
            />
          ))}
          {getTypingIndicator()}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="message-input-area">
        <div className="message-input-container">
          <button 
            className="input-action-btn"
            onClick={() => setShowFileUpload(!showFileUpload)}
          >
            <IoIosAttach size={20} />
          </button>
          
          <div className="message-input-wrapper">
            <input
              type="text"
              value={messageText}
              onChange={handleTyping}
              onKeyPress={handleKeyPress}
              placeholder="Type a message"
              className="message-input"
            />
            <button 
              className="input-action-btn"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <IoIosEmoji size={20} />
            </button>
          </div>
          
          {messageText.trim() ? (
            <button 
              className="send-btn"
              onClick={handleSendMessage}
            >
              <IoIosSend size={20} />
            </button>
          ) : (
            <button 
              className="voice-btn"
              onClick={() => setShowVoiceRecorder(!showVoiceRecorder)}
            >
              <IoIosMic size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Modals */}
      {showEmojiPicker && (
        <EmojiPicker
          onEmojiSelect={(emoji) => {
            setMessageText(prev => prev + emoji);
            setShowEmojiPicker(false);
          }}
          onClose={() => setShowEmojiPicker(false)}
        />
      )}

      {showVoiceRecorder && (
        <VoiceRecorder
          onClose={() => setShowVoiceRecorder(false)}
          onSend={(audioBlob) => {
            // Handle voice message sending
            console.log('Voice message:', audioBlob);
            setShowVoiceRecorder(false);
          }}
        />
      )}

      {showFileUpload && (
        <FileUpload
          onClose={() => setShowFileUpload(false)}
          onSend={(file, type) => {
            // Handle file sending
            console.log('File:', file, 'Type:', type);
            setShowFileUpload(false);
          }}
        />
      )}
    </div>
  );
};

export default ChatArea;