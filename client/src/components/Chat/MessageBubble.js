import React, { useState } from 'react';
import {
  Box,
  Typography,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Tooltip
} from '@mui/material';
import {
  Reply,
  Forward,
  Star,
  Delete,
  Edit,
  Copy,
  Done,
  DoneAll,
  Schedule,
  MoreVert
} from '@mui/icons-material';
import { format } from 'date-fns';

import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';

const MessageBubble = ({ message, isOwn, isFirstInGroup, isLastInGroup, chat }) => {
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [showReactions, setShowReactions] = useState(false);
  
  const { user } = useAuth();
  const { reactToMessage, deleteMessage, starMessage } = useChat();

  const handleMenuOpen = (event) => {
    event.stopPropagation();
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleReaction = async (emoji) => {
    await reactToMessage(message._id, emoji);
    setShowReactions(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    handleMenuClose();
  };

  const handleReply = () => {
    // TODO: Implement reply functionality
    console.log('Reply to message:', message._id);
    handleMenuClose();
  };

  const handleForward = () => {
    // TODO: Implement forward functionality
    console.log('Forward message:', message._id);
    handleMenuClose();
  };

  const handleStar = async () => {
    await starMessage(message._id);
    handleMenuClose();
  };

  const handleEdit = () => {
    // TODO: Implement edit functionality
    console.log('Edit message:', message._id);
    handleMenuClose();
  };

  const handleDelete = async () => {
    await deleteMessage(message._id, 'me');
    handleMenuClose();
  };

  const getMessageStatus = () => {
    if (!isOwn) return null;

    const isRead = message.readBy?.some(read => read.user !== user.id);
    const isDelivered = message.deliveredTo?.some(delivery => delivery.user !== user.id);

    if (isRead) {
      return <DoneAll sx={{ fontSize: 16, color: 'primary.main' }} />;
    } else if (isDelivered) {
      return <DoneAll sx={{ fontSize: 16, color: 'text.secondary' }} />;
    } else {
      return <Done sx={{ fontSize: 16, color: 'text.secondary' }} />;
    }
  };

  const formatTime = (date) => {
    return format(new Date(date), 'HH:mm');
  };

  const renderMessageContent = () => {
    if (message.isDeleted) {
      return (
        <Typography
          variant="body2"
          sx={{
            fontStyle: 'italic',
            color: 'text.secondary'
          }}
        >
          This message was deleted
        </Typography>
      );
    }

    switch (message.messageType) {
      case 'image':
        return (
          <Box>
            <img
              src={message.media?.url}
              alt="Shared image"
              style={{
                maxWidth: '100%',
                maxHeight: 300,
                borderRadius: 8,
                objectFit: 'cover'
              }}
            />
            {message.content && (
              <Typography variant="body2" sx={{ mt: 1 }}>
                {message.content}
              </Typography>
            )}
          </Box>
        );

      case 'video':
        return (
          <Box>
            <video
              src={message.media?.url}
              controls
              style={{
                maxWidth: '100%',
                maxHeight: 300,
                borderRadius: 8
              }}
            />
            {message.content && (
              <Typography variant="body2" sx={{ mt: 1 }}>
                {message.content}
              </Typography>
            )}
          </Box>
        );

      case 'audio':
      case 'voice':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <audio src={message.media?.url} controls style={{ maxWidth: 200 }} />
            {message.messageType === 'voice' && (
              <Typography variant="caption" color="text.secondary">
                Voice message
              </Typography>
            )}
          </Box>
        );

      case 'document':
        return (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              p: 1,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              bgcolor: 'background.default'
            }}
          >
            <Typography variant="body2">📄</Typography>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {message.media?.filename || 'Document'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {message.media?.size ? `${Math.round(message.media.size / 1024)} KB` : ''}
              </Typography>
            </Box>
          </Box>
        );

      default:
        return (
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {message.content}
          </Typography>
        );
    }
  };

  const reactions = message.reactions || [];
  const isStarred = message.isStarred?.some(star => star.user === user.id);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: isOwn ? 'row-reverse' : 'row',
        mb: isLastInGroup ? 1 : 0.25,
        alignItems: 'flex-start',
        gap: 1
      }}
    >
      {/* Avatar for group chats */}
      {!isOwn && chat.isGroupChat && isLastInGroup && (
        <Avatar
          src={message.sender.avatar}
          sx={{ width: 32, height: 32 }}
        >
          {message.sender.name.charAt(0).toUpperCase()}
        </Avatar>
      )}

      {/* Message bubble */}
      <Box
        sx={{
          maxWidth: '70%',
          position: 'relative',
          '&:hover .message-menu': {
            opacity: 1
          }
        }}
      >
        {/* Sender name for group chats */}
        {!isOwn && chat.isGroupChat && isFirstInGroup && (
          <Typography
            variant="caption"
            sx={{
              color: 'primary.main',
              fontWeight: 500,
              ml: 1,
              mb: 0.5,
              display: 'block'
            }}
          >
            {message.sender.name}
          </Typography>
        )}

        {/* Reply preview */}
        {message.replyTo && (
          <Box
            sx={{
              bgcolor: isOwn ? 'rgba(0, 0, 0, 0.1)' : 'rgba(0, 0, 0, 0.05)',
              p: 1,
              borderRadius: '8px 8px 0 0',
              borderLeft: 3,
              borderColor: 'primary.main'
            }}
          >
            <Typography variant="caption" color="primary.main" sx={{ fontWeight: 500 }}>
              {message.replyTo.sender?.name || 'Unknown'}
            </Typography>
            <Typography variant="caption" display="block" color="text.secondary">
              {message.replyTo.content || `${message.replyTo.messageType} message`}
            </Typography>
          </Box>
        )}

        {/* Message content */}
        <Box
          className={`message-bubble ${isOwn ? 'sent' : 'received'} ${
            chat.isGroupChat ? (isOwn ? 'group-sent' : 'group-received') : ''
          }`}
          sx={{
            bgcolor: isOwn ? 'secondary.light' : 'background.paper',
            borderRadius: message.replyTo ? '0 0 8px 8px' : '8px',
            borderBottomRightRadius: isOwn && isLastInGroup ? '2px' : '8px',
            borderBottomLeftRadius: !isOwn && isLastInGroup ? '2px' : '8px',
            position: 'relative',
            boxShadow: 1
          }}
        >
          {/* Starred indicator */}
          {isStarred && (
            <Star
              sx={{
                position: 'absolute',
                top: 4,
                right: 4,
                fontSize: 16,
                color: 'warning.main'
              }}
            />
          )}

          {/* Message content */}
          {renderMessageContent()}

          {/* Message info */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 0.5,
              mt: 0.5
            }}
          >
            {message.isEdited && (
              <Typography variant="caption" color="text.secondary">
                edited
              </Typography>
            )}
            
            <Typography variant="caption" color="text.secondary">
              {formatTime(message.createdAt)}
            </Typography>
            
            {getMessageStatus()}
          </Box>

          {/* Reactions */}
          {reactions.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 0.5,
                mt: 1
              }}
            >
              {reactions.reduce((acc, reaction) => {
                const existing = acc.find(r => r.emoji === reaction.emoji);
                if (existing) {
                  existing.count++;
                  existing.users.push(reaction.user);
                } else {
                  acc.push({
                    emoji: reaction.emoji,
                    count: 1,
                    users: [reaction.user]
                  });
                }
                return acc;
              }, []).map((reaction, index) => (
                <Chip
                  key={index}
                  label={`${reaction.emoji} ${reaction.count}`}
                  size="small"
                  variant="outlined"
                  onClick={() => handleReaction(reaction.emoji)}
                  sx={{
                    height: 24,
                    fontSize: '0.75rem',
                    bgcolor: reaction.users.includes(user.id) ? 'primary.light' : 'transparent'
                  }}
                />
              ))}
            </Box>
          )}
        </Box>

        {/* Message menu */}
        <IconButton
          className="message-menu"
          size="small"
          onClick={handleMenuOpen}
          sx={{
            position: 'absolute',
            top: 0,
            right: isOwn ? 'auto' : -40,
            left: isOwn ? -40 : 'auto',
            opacity: 0,
            transition: 'opacity 0.2s',
            bgcolor: 'background.paper',
            boxShadow: 1,
            '&:hover': {
              bgcolor: 'action.hover'
            }
          }}
        >
          <MoreVert fontSize="small" />
        </IconButton>
      </Box>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: isOwn ? 'left' : 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: isOwn ? 'right' : 'left',
        }}
      >
        <MenuItem onClick={handleReply}>
          <ListItemIcon>
            <Reply fontSize="small" />
          </ListItemIcon>
          <ListItemText>Reply</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleForward}>
          <ListItemIcon>
            <Forward fontSize="small" />
          </ListItemIcon>
          <ListItemText>Forward</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleStar}>
          <ListItemIcon>
            <Star fontSize="small" />
          </ListItemIcon>
          <ListItemText>{isStarred ? 'Unstar' : 'Star'}</ListItemText>
        </MenuItem>

        {message.messageType === 'text' && (
          <MenuItem onClick={handleCopy}>
            <ListItemIcon>
              <Copy fontSize="small" />
            </ListItemIcon>
            <ListItemText>Copy</ListItemText>
          </MenuItem>
        )}

        {isOwn && (
          <MenuItem onClick={handleEdit}>
            <ListItemIcon>
              <Edit fontSize="small" />
            </ListItemIcon>
            <ListItemText>Edit</ListItemText>
          </MenuItem>
        )}

        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default MessageBubble;