import React, { useState, useEffect } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Badge,
  IconButton,
  TextField,
  InputAdornment,
  Fab,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  Search,
  Add,
  Group,
  PersonAdd,
  MoreVert,
  PushPin,
  Archive,
  Delete,
  VolumeOff
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import NewChatDialog from '../Chat/NewChatDialog';
import NewGroupDialog from '../Chat/NewGroupDialog';

const ChatList = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChatDialog, setShowNewChatDialog] = useState(false);
  const [showNewGroupDialog, setShowNewGroupDialog] = useState(false);
  const [fabMenuAnchor, setFabMenuAnchor] = useState(null);
  const [chatMenuAnchor, setChatMenuAnchor] = useState(null);
  const [selectedChat, setSelectedChat] = useState(null);

  const { user } = useAuth();
  const { chats, activeChat, setActiveChat, loading } = useChat();
  const { getUserStatus, getTypingUsers } = useSocket();

  const filteredChats = chats.filter(chat => {
    if (!searchQuery) return true;
    
    const chatName = chat.isGroupChat 
      ? chat.chatName 
      : chat.users.find(u => u._id !== user.id)?.name || '';
    
    return chatName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleChatClick = (chat) => {
    setActiveChat(chat);
  };

  const handleFabClick = (event) => {
    setFabMenuAnchor(event.currentTarget);
  };

  const handleFabMenuClose = () => {
    setFabMenuAnchor(null);
  };

  const handleChatMenuOpen = (event, chat) => {
    event.stopPropagation();
    setSelectedChat(chat);
    setChatMenuAnchor(event.currentTarget);
  };

  const handleChatMenuClose = () => {
    setChatMenuAnchor(null);
    setSelectedChat(null);
  };

  const getChatName = (chat) => {
    if (chat.isGroupChat) {
      return chat.chatName;
    }
    const otherUser = chat.users.find(u => u._id !== user.id);
    return otherUser?.name || 'Unknown User';
  };

  const getChatAvatar = (chat) => {
    if (chat.isGroupChat) {
      return chat.groupAvatar || '';
    }
    const otherUser = chat.users.find(u => u._id !== user.id);
    return otherUser?.avatar || '';
  };

  const getLastMessage = (chat) => {
    if (!chat.latestMessage) return '';
    
    const message = chat.latestMessage;
    const isOwn = message.sender === user.id;
    const prefix = isOwn ? 'You: ' : '';
    
    if (message.messageType === 'text') {
      return prefix + message.content;
    } else {
      return prefix + `📎 ${message.messageType}`;
    }
  };

  const getLastMessageTime = (chat) => {
    if (!chat.latestMessage) return '';
    
    try {
      return formatDistanceToNow(new Date(chat.latestMessage.createdAt), { addSuffix: false });
    } catch (error) {
      return '';
    }
  };

  const isOnline = (chat) => {
    if (chat.isGroupChat) return false;
    const otherUser = chat.users.find(u => u._id !== user.id);
    return getUserStatus(otherUser?._id).isOnline;
  };

  const getTypingText = (chat) => {
    const typingUsers = getTypingUsers(chat._id);
    if (typingUsers.size === 0) return '';
    
    const names = Array.from(typingUsers.values());
    if (names.length === 1) {
      return `${names[0]} is typing...`;
    } else if (names.length === 2) {
      return `${names[0]} and ${names[1]} are typing...`;
    } else {
      return `${names[0]} and ${names.length - 1} others are typing...`;
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Search */}
      <Box sx={{ p: 2, pb: 1 }}>
        <TextField
          fullWidth
          placeholder="Search chats..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search color="action" />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 20,
              bgcolor: 'background.default'
            }
          }}
        />
      </Box>

      {/* Chat List */}
      <Box sx={{ flex: 1, overflow: 'auto' }} className="custom-scrollbar">
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : filteredChats.length === 0 ? (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="body2" color="text.secondary">
              {searchQuery ? 'No chats found' : 'No chats yet'}
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {filteredChats.map((chat) => {
              const typingText = getTypingText(chat);
              const isActive = activeChat?._id === chat._id;
              
              return (
                <ListItem
                  key={chat._id}
                  button
                  onClick={() => handleChatClick(chat)}
                  selected={isActive}
                  sx={{
                    borderLeft: isActive ? 3 : 0,
                    borderColor: 'primary.main',
                    bgcolor: isActive ? 'action.selected' : 'transparent',
                    '&:hover': {
                      bgcolor: 'action.hover'
                    }
                  }}
                >
                  <ListItemAvatar>
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      badgeContent={
                        !chat.isGroupChat && isOnline(chat) ? (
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
                      <Avatar src={getChatAvatar(chat)}>
                        {getChatName(chat).charAt(0).toUpperCase()}
                      </Avatar>
                    </Badge>
                  </ListItemAvatar>
                  
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 500,
                            flex: 1,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {getChatName(chat)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {getLastMessageTime(chat)}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Typography
                        variant="body2"
                        color={typingText ? 'primary.main' : 'text.secondary'}
                        sx={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          fontStyle: typingText ? 'italic' : 'normal'
                        }}
                      >
                        {typingText || getLastMessage(chat)}
                      </Typography>
                    }
                  />
                  
                  <IconButton
                    size="small"
                    onClick={(e) => handleChatMenuOpen(e, chat)}
                    sx={{ opacity: 0.7 }}
                  >
                    <MoreVert fontSize="small" />
                  </IconButton>
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>

      {/* Floating Action Button */}
      <Fab
        color="primary"
        sx={{
          position: 'absolute',
          bottom: 16,
          right: 16,
          zIndex: 1000
        }}
        onClick={handleFabClick}
      >
        <Add />
      </Fab>

      {/* FAB Menu */}
      <Menu
        anchorEl={fabMenuAnchor}
        open={Boolean(fabMenuAnchor)}
        onClose={handleFabMenuClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
      >
        <MenuItem onClick={() => {
          setShowNewChatDialog(true);
          handleFabMenuClose();
        }}>
          <ListItemIcon>
            <PersonAdd fontSize="small" />
          </ListItemIcon>
          New Chat
        </MenuItem>
        <MenuItem onClick={() => {
          setShowNewGroupDialog(true);
          handleFabMenuClose();
        }}>
          <ListItemIcon>
            <Group fontSize="small" />
          </ListItemIcon>
          New Group
        </MenuItem>
      </Menu>

      {/* Chat Context Menu */}
      <Menu
        anchorEl={chatMenuAnchor}
        open={Boolean(chatMenuAnchor)}
        onClose={handleChatMenuClose}
      >
        <MenuItem onClick={handleChatMenuClose}>
          <ListItemIcon>
            <PushPin fontSize="small" />
          </ListItemIcon>
          Pin Chat
        </MenuItem>
        <MenuItem onClick={handleChatMenuClose}>
          <ListItemIcon>
            <VolumeOff fontSize="small" />
          </ListItemIcon>
          Mute
        </MenuItem>
        <MenuItem onClick={handleChatMenuClose}>
          <ListItemIcon>
            <Archive fontSize="small" />
          </ListItemIcon>
          Archive
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleChatMenuClose} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          Delete Chat
        </MenuItem>
      </Menu>

      {/* Dialogs */}
      <NewChatDialog
        open={showNewChatDialog}
        onClose={() => setShowNewChatDialog(false)}
      />
      
      <NewGroupDialog
        open={showNewGroupDialog}
        onClose={() => setShowNewGroupDialog(false)}
      />
    </Box>
  );
};

export default ChatList;