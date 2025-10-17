import React from 'react';
import { Box, Typography } from '@mui/material';

const TypingIndicator = ({ chat, typingUsers }) => {
  const typingNames = Array.from(typingUsers.values());
  
  const getTypingText = () => {
    if (typingNames.length === 1) {
      return `${typingNames[0]} is typing`;
    } else if (typingNames.length === 2) {
      return `${typingNames[0]} and ${typingNames[1]} are typing`;
    } else if (typingNames.length > 2) {
      return `${typingNames[0]} and ${typingNames.length - 1} others are typing`;
    }
    return '';
  };

  if (typingNames.length === 0) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        mb: 1,
        ml: 1
      }}
    >
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderRadius: '18px',
          px: 2,
          py: 1,
          boxShadow: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}
      >
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontSize: '0.875rem' }}
        >
          {getTypingText()}
        </Typography>
        
        <Box className="typing-dots">
          <Box className="typing-dot" />
          <Box className="typing-dot" />
          <Box className="typing-dot" />
        </Box>
      </Box>
    </Box>
  );
};

export default TypingIndicator;