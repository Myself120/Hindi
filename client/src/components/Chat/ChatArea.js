import React, { useState, useEffect, useRef } from 'react';
import { Box } from '@mui/material';

import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';

const ChatArea = () => {
  const { activeChat, messages, fetchMessages } = useChat();
  const { markAsRead } = useSocket();
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const chatMessages = messages[activeChat?._id] || [];

  // Scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load more messages when scrolling to top
  const loadMoreMessages = async () => {
    if (!activeChat || loading || !hasMore) return;

    setLoading(true);
    const newMessages = await fetchMessages(activeChat._id, page + 1);
    
    if (newMessages.length === 0) {
      setHasMore(false);
    } else {
      setPage(prev => prev + 1);
    }
    
    setLoading(false);
  };

  // Mark messages as read when chat is opened
  useEffect(() => {
    if (activeChat && chatMessages.length > 0) {
      const lastMessage = chatMessages[chatMessages.length - 1];
      if (lastMessage && lastMessage.sender !== activeChat.users.find(u => u._id !== activeChat._id)?._id) {
        markAsRead(null, activeChat._id);
      }
    }
  }, [activeChat, chatMessages, markAsRead]);

  // Reset pagination when chat changes
  useEffect(() => {
    setPage(1);
    setHasMore(true);
  }, [activeChat]);

  // Scroll to bottom on new messages
  useEffect(() => {
    scrollToBottom();
  }, [chatMessages.length]);

  if (!activeChat) {
    return null;
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper'
      }}
    >
      {/* Chat Header */}
      <ChatHeader chat={activeChat} />

      {/* Messages Area */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* Chat Background */}
        <Box
          className="chat-background"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 0
          }}
        />

        {/* Message List */}
        <MessageList
          messages={chatMessages}
          chat={activeChat}
          onLoadMore={loadMoreMessages}
          hasMore={hasMore}
          loading={loading}
        />

        {/* Scroll to bottom reference */}
        <div ref={messagesEndRef} />
      </Box>

      {/* Message Input */}
      <MessageInput chat={activeChat} />
    </Box>
  );
};

export default ChatArea;