import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Divider
} from '@mui/material';
import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns';

import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

const MessageList = ({ messages, chat, onLoadMore, hasMore, loading }) => {
  const { user } = useAuth();
  const { getTypingUsers } = useSocket();
  const messagesContainerRef = useRef(null);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const typingUsers = getTypingUsers(chat._id);
  const hasTypingUsers = typingUsers.size > 0;

  // Group messages by date
  const groupMessagesByDate = (messages) => {
    const groups = {};
    
    messages.forEach(message => {
      const date = new Date(message.createdAt);
      const dateKey = format(date, 'yyyy-MM-dd');
      
      if (!groups[dateKey]) {
        groups[dateKey] = {
          date,
          messages: []
        };
      }
      
      groups[dateKey].messages.push(message);
    });
    
    return Object.values(groups).sort((a, b) => a.date - b.date);
  };

  const formatDateHeader = (date) => {
    if (isToday(date)) {
      return 'Today';
    } else if (isYesterday(date)) {
      return 'Yesterday';
    } else {
      return format(date, 'MMMM d, yyyy');
    }
  };

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    
    // Show scroll to bottom button when not at bottom
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollButton(!isAtBottom);
    
    // Load more messages when scrolled to top
    if (scrollTop === 0 && hasMore && !loading) {
      onLoadMore();
    }
  };

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const messageGroups = groupMessagesByDate(messages);

  return (
    <Box
      ref={messagesContainerRef}
      onScroll={handleScroll}
      sx={{
        flex: 1,
        overflow: 'auto',
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: 1
      }}
      className="custom-scrollbar"
    >
      {/* Loading indicator at top */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
          <CircularProgress size={24} />
        </Box>
      )}

      {/* Messages grouped by date */}
      {messageGroups.map((group, groupIndex) => (
        <Box key={group.date.toISOString()}>
          {/* Date header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              my: 2
            }}
          >
            <Typography
              variant="caption"
              sx={{
                bgcolor: 'rgba(0, 0, 0, 0.1)',
                px: 2,
                py: 0.5,
                borderRadius: 20,
                color: 'text.secondary'
              }}
            >
              {formatDateHeader(group.date)}
            </Typography>
          </Box>

          {/* Messages for this date */}
          {group.messages.map((message, index) => {
            const isOwn = message.sender._id === user.id;
            const prevMessage = index > 0 ? group.messages[index - 1] : null;
            const nextMessage = index < group.messages.length - 1 ? group.messages[index + 1] : null;
            
            // Check if this message is part of a consecutive group from same sender
            const isFirstInGroup = !prevMessage || prevMessage.sender._id !== message.sender._id;
            const isLastInGroup = !nextMessage || nextMessage.sender._id !== message.sender._id;
            
            return (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={isOwn}
                isFirstInGroup={isFirstInGroup}
                isLastInGroup={isLastInGroup}
                chat={chat}
              />
            );
          })}
        </Box>
      ))}

      {/* Typing indicator */}
      {hasTypingUsers && (
        <TypingIndicator chat={chat} typingUsers={typingUsers} />
      )}

      {/* Empty state */}
      {messages.length === 0 && !loading && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
            textAlign: 'center',
            opacity: 0.6
          }}
        >
          <Typography variant="h6" gutterBottom>
            No messages yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Start the conversation by sending a message
          </Typography>
        </Box>
      )}

      {/* Scroll to bottom button */}
      {showScrollButton && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 100,
            right: 30,
            zIndex: 1000
          }}
        >
          <Box
            onClick={scrollToBottom}
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: 2,
              '&:hover': {
                bgcolor: 'primary.dark'
              }
            }}
          >
            ↓
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default MessageList;