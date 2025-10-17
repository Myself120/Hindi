import React from 'react';
import { Box, Typography, Container } from '@mui/material';
import { WhatsApp, Lock, Computer } from '@mui/icons-material';

const WelcomeScreen = () => {
  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'100\' height=\'100\' viewBox=\'0 0 100 100\'%3E%3Cg fill-opacity=\'0.03\'%3E%3Cpolygon fill=\'%23000\' points=\'50 0 60 40 100 50 60 60 50 100 40 60 0 50 40 40\'/%3E%3C/g%3E%3C/svg%3E")',
        position: 'relative'
      }}
    >
      <Container maxWidth="sm">
        <Box
          sx={{
            textAlign: 'center',
            p: 4,
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 1
          }}
        >
          {/* Logo */}
          <Box sx={{ mb: 4 }}>
            <WhatsApp
              sx={{
                fontSize: 120,
                color: 'primary.main',
                opacity: 0.8
              }}
            />
          </Box>

          {/* Main heading */}
          <Typography
            variant="h4"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 300,
              color: 'text.primary',
              mb: 3
            }}
          >
            WhatsApp Clone Web
          </Typography>

          {/* Description */}
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mb: 4, lineHeight: 1.6 }}
          >
            Send and receive messages without keeping your phone online.
            Use WhatsApp on up to 4 linked devices and 1 phone at the same time.
          </Typography>

          {/* Features */}
          <Box sx={{ mb: 4 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                mb: 2
              }}
            >
              <Lock sx={{ fontSize: 20, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                End-to-end encrypted
              </Typography>
            </Box>
            
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1
              }}
            >
              <Computer sx={{ fontSize: 20, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                Works on desktop and mobile
              </Typography>
            </Box>
          </Box>

          {/* Instructions */}
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              fontStyle: 'italic',
              opacity: 0.8
            }}
          >
            Select a chat to start messaging
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default WelcomeScreen;