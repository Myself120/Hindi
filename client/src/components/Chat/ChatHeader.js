import React, { useState } from 'react';
import {
  Box,
  Avatar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Badge,
  Tooltip
} from '@mui/material';
import {
  Call,
  VideoCall,
  Search,
  MoreVert,
  Info,
  Block,
  Delete,
  Archive,
  PushPin,
  VolumeOff,
  Wallpaper
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

const ChatHeader = ({ chat }) => {
  const [menuAnchor, setMenuAnchor] = useState(null);
  const { user } = useAuth();
  const { getUserStatus, getTypingUsers } = useSocket();

  const handleMenuOpen = (event) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const getChatName = () => {
    if (chat.isGroupChat) {
      return chat.chatName;
    }
    const otherUser = chat.users.find(u => u._id !== user.id);
    return otherUser?.name || 'Unknown User';
  };

  const getChatAvatar = () => {
    if (chat.isGroupChat) {
      return chat.groupAvatar || '';
    }
    const otherUser = chat.users.find(u => u._id !== user.id);
    return otherUser?.avatar || '';
  };

  const getStatusText = () => {
    if (chat.isGroupChat) {
      const participantCount = chat.users.length;
      return `${participantCount} participants`;
    }

    const otherUser = chat.users.find(u => u._id !== user.id);
    if (!otherUser) return '';

    const typingUsers = getTypingUsers(chat._id);
    if (typingUsers.size > 0) {
      return 'typing...';
    }

    const userStatus = getUserStatus(otherUser._id);
    if (userStatus.isOnline) {
      return 'online';
    } else if (userStatus.lastSeen) {
      try {
        return `last seen ${formatDistanceToNow(new Date(userStatus.lastSeen), { addSuffix: true })}`;
      } catch (error) {
        return 'offline';
      }
    }

    return 'offline';
  };

  const isOnline = () => {
    if (chat.isGroupChat) return false;
    const otherUser = chat.users.find(u => u._id !== user.id);
    return getUserStatus(otherUser?._id).isOnline;
  };

  const isTyping = () => {
    const typingUsers = getTypingUsers(chat._id);
    return typingUsers.size > 0;
  };

  const handleVoiceCall = () => {
    // TODO: Implement voice call
    console.log('Starting voice call...');
    handleMenuClose();
  };

  const handleVideoCall = () => {
    // TODO: Implement video call
    console.log('Starting video call...');
    handleMenuClose();
  };

  const handleSearch = () => {
    // TODO: Implement chat search
    console.log('Opening search...');
    handleMenuClose();
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        p: 2,
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        minHeight: 70
      }}
    >
      {/* Avatar and Info */}
      <Box sx={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
        <Badge
          overlap="circular"
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          badgeContent={
            !chat.isGroupChat && isOnline() ? (
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  bgcolor: 'success.main',
                  border: '2px solid white'
                }}
              />
            ) : null
          }
        >
          <Avatar
            src={getChatAvatar()}
            sx={{ width: 40, height: 40, mr: 2 }}
          >
            {getChatName().charAt(0).toUpperCase()}
          </Avatar>
        </Badge>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 500,
              fontSize: '1rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {getChatName()}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: isTyping() ? 'primary.main' : 'text.secondary',
              fontStyle: isTyping() ? 'italic' : 'normal',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {getStatusText()}
          </Typography>
        </Box>
      </Box>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Tooltip title="Voice call">
          <IconButton onClick={handleVoiceCall}>
            <Call />
          </IconButton>
        </Tooltip>

        <Tooltip title="Video call">
          <IconButton onClick={handleVideoCall}>
            <VideoCall />
          </IconButton>
        </Tooltip>

        <Tooltip title="Search">
          <IconButton onClick={handleSearch}>
            <Search />
          </IconButton>
        </Tooltip>

        <Tooltip title="Menu">
          <IconButton onClick={handleMenuOpen}>
            <MoreVert />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: { minWidth: 200 }
        }}
      >
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <Info fontSize="small" />
          </ListItemIcon>
          <ListItemText>Contact info</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <PushPin fontSize="small" />
          </ListItemIcon>
          <ListItemText>Pin chat</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <VolumeOff fontSize="small" />
          </ListItemIcon>
          <ListItemText>Mute notifications</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <Wallpaper fontSize="small" />
          </ListItemIcon>
          <ListItemText>Wallpaper</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <Archive fontSize="small" />
          </ListItemIcon>
          <ListItemText>Archive chat</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <Block fontSize="small" />
          </ListItemIcon>
          <ListItemText>Block</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>Delete chat</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ChatHeader;