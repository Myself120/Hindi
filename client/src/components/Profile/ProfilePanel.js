import React, { useState } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  TextField,
  Button,
  Divider,
  Paper
} from '@mui/material';
import { ArrowBack, Edit, PhotoCamera } from '@mui/icons-material';

import { useAuth } from '../../context/AuthContext';

const ProfilePanel = ({ onClose }) => {
  const { user, updateProfile, uploadAvatar } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    about: user?.about || ''
  });

  const handleSave = async () => {
    const result = await updateProfile(formData);
    if (result.success) {
      setEditing(false);
    }
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files[0];
    if (file) {
      await uploadAvatar(file);
    }
  };

  return (
    <Box sx={{ height: '100%', bgcolor: 'background.paper' }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: 2,
          bgcolor: 'primary.main',
          color: 'primary.contrastText'
        }}
      >
        <IconButton onClick={onClose} sx={{ color: 'inherit', mr: 2 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h6">Profile</Typography>
      </Box>

      {/* Content */}
      <Box sx={{ p: 3 }}>
        {/* Avatar Section */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{ position: 'relative', display: 'inline-block' }}>
            <Avatar
              src={user?.avatar}
              sx={{ width: 120, height: 120, mb: 2 }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
            <IconButton
              component="label"
              sx={{
                position: 'absolute',
                bottom: 16,
                right: -8,
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': { bgcolor: 'primary.dark' }
              }}
            >
              <PhotoCamera />
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleAvatarChange}
              />
            </IconButton>
          </Box>
        </Box>

        {/* Profile Form */}
        <Paper sx={{ p: 3 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Name
            </Typography>
            {editing ? (
              <TextField
                fullWidth
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                variant="outlined"
                size="small"
              />
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="body1">{user?.name}</Typography>
                <IconButton onClick={() => setEditing(true)} size="small">
                  <Edit fontSize="small" />
                </IconButton>
              </Box>
            )}
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              About
            </Typography>
            {editing ? (
              <TextField
                fullWidth
                multiline
                rows={3}
                value={formData.about}
                onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                variant="outlined"
                size="small"
              />
            ) : (
              <Typography variant="body1">{user?.about}</Typography>
            )}
          </Box>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Email
            </Typography>
            <Typography variant="body1">{user?.email}</Typography>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Phone
            </Typography>
            <Typography variant="body1">{user?.phone}</Typography>
          </Box>

          {editing && (
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button variant="contained" onClick={handleSave}>
                Save
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default ProfilePanel;