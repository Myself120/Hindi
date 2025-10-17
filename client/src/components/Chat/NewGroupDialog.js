import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Checkbox,
  Typography,
  Box,
  Chip
} from '@mui/material';

import { useChat } from '../../context/ChatContext';

const NewGroupDialog = ({ open, onClose }) => {
  const [groupName, setGroupName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [description, setDescription] = useState('');

  const { contacts, createGroupChat } = useChat();

  const handleUserToggle = (user) => {
    setSelectedUsers(prev => {
      const isSelected = prev.some(u => u._id === user._id);
      if (isSelected) {
        return prev.filter(u => u._id !== user._id);
      } else {
        return [...prev, user];
      }
    });
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) return;

    const userIds = selectedUsers.map(user => user._id);
    const group = await createGroupChat(groupName.trim(), userIds, description.trim());
    
    if (group) {
      handleClose();
    }
  };

  const handleClose = () => {
    onClose();
    setGroupName('');
    setSelectedUsers([]);
    setDescription('');
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>New Group</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          label="Group Name"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          margin="normal"
          required
        />

        <TextField
          fullWidth
          label="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          margin="normal"
          multiline
          rows={2}
        />

        {/* Selected users */}
        {selectedUsers.length > 0 && (
          <Box sx={{ mt: 2, mb: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Selected ({selectedUsers.length}):
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {selectedUsers.map((user) => (
                <Chip
                  key={user._id}
                  label={user.name}
                  onDelete={() => handleUserToggle(user)}
                  avatar={<Avatar src={user.avatar}>{user.name.charAt(0)}</Avatar>}
                  size="small"
                />
              ))}
            </Box>
          </Box>
        )}

        {/* Contact list */}
        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
          Select Contacts:
        </Typography>
        
        <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
          {contacts.length > 0 ? (
            <List>
              {contacts.map((contact) => (
                <ListItem
                  key={contact.user._id}
                  button
                  onClick={() => handleUserToggle(contact.user)}
                >
                  <Checkbox
                    checked={selectedUsers.some(u => u._id === contact.user._id)}
                    onChange={() => handleUserToggle(contact.user)}
                  />
                  <ListItemAvatar>
                    <Avatar src={contact.user.avatar}>
                      {contact.user.name.charAt(0).toUpperCase()}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={contact.name || contact.user.name}
                    secondary={contact.user.email}
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textAlign: 'center', p: 4 }}
            >
              No contacts available. Add some contacts first.
            </Typography>
          )}
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          onClick={handleCreateGroup}
          variant="contained"
          disabled={!groupName.trim() || selectedUsers.length === 0}
        >
          Create Group
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NewGroupDialog;