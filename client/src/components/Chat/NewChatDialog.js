import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Box,
  CircularProgress,
  InputAdornment
} from '@mui/material';
import { Search } from '@mui/icons-material';

import { useChat } from '../../context/ChatContext';

const NewChatDialog = ({ open, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const { searchUsers, createChat, addContact } = useChat();

  useEffect(() => {
    const searchUsersDebounced = async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([]);
        return;
      }

      setLoading(true);
      const results = await searchUsers(searchQuery);
      setSearchResults(results);
      setLoading(false);
    };

    const timeoutId = setTimeout(searchUsersDebounced, 500);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, searchUsers]);

  const handleUserClick = async (user) => {
    const chat = await createChat(user._id);
    if (chat) {
      onClose();
      setSearchQuery('');
      setSearchResults([]);
    }
  };

  const handleClose = () => {
    onClose();
    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>New Chat</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          placeholder="Search users by name, email, or phone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          margin="normal"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />

        <Box sx={{ mt: 2, minHeight: 200 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : searchResults.length > 0 ? (
            <List>
              {searchResults.map((user) => (
                <ListItem
                  key={user._id}
                  button
                  onClick={() => handleUserClick(user)}
                >
                  <ListItemAvatar>
                    <Avatar src={user.avatar}>
                      {user.name.charAt(0).toUpperCase()}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={user.name}
                    secondary={user.email}
                  />
                </ListItem>
              ))}
            </List>
          ) : searchQuery.trim().length >= 2 ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: 'center', p: 4 }}
            >
              No users found
            </Typography>
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: 'center', p: 4 }}
            >
              Start typing to search for users
            </Typography>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default NewChatDialog;