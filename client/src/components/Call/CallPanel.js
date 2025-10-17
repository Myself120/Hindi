import React from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';

const CallPanel = ({ onClose }) => {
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
        <Typography variant="h6">Calls</Typography>
      </Box>

      {/* Content */}
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Video/Voice Calls
        </Typography>
        <Typography variant="body2" color="text.secondary">
          WebRTC-based calling feature will be implemented here
        </Typography>
      </Box>
    </Box>
  );
};

export default CallPanel;