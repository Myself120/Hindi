import React, { useState } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  IconButton,
  Fab,
  Badge,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  Call,
  VideoCall,
  CallMade,
  CallReceived,
  CallMissed,
  MoreVert,
  Delete,
  Info
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

const CallList = () => {
  const [callMenuAnchor, setCallMenuAnchor] = useState(null);
  const [selectedCall, setSelectedCall] = useState(null);

  // Mock call data - in real app this would come from context/API
  const calls = [
    {
      id: '1',
      user: {
        _id: '1',
        name: 'John Doe',
        avatar: '',
        phone: '+1234567890'
      },
      type: 'video', // 'voice' or 'video'
      direction: 'outgoing', // 'incoming', 'outgoing', 'missed'
      duration: 120, // in seconds
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      isGroupCall: false
    },
    {
      id: '2',
      user: {
        _id: '2',
        name: 'Jane Smith',
        avatar: '',
        phone: '+1234567891'
      },
      type: 'voice',
      direction: 'incoming',
      duration: 0,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      isGroupCall: false
    },
    {
      id: '3',
      user: {
        _id: '3',
        name: 'Team Meeting',
        avatar: '',
        phone: ''
      },
      type: 'video',
      direction: 'missed',
      duration: 0,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      isGroupCall: true,
      participants: 5
    }
  ];

  const handleCallMenuOpen = (event, call) => {
    event.stopPropagation();
    setSelectedCall(call);
    setCallMenuAnchor(event.currentTarget);
  };

  const handleCallMenuClose = () => {
    setCallMenuAnchor(null);
    setSelectedCall(null);
  };

  const handleCallClick = (call) => {
    // TODO: Initiate call
    console.log('Calling:', call.user.name);
  };

  const getCallIcon = (call) => {
    const iconProps = {
      fontSize: 'small',
      color: call.direction === 'missed' ? 'error' : 
             call.direction === 'outgoing' ? 'success' : 'primary'
    };

    if (call.direction === 'outgoing') {
      return <CallMade {...iconProps} />;
    } else if (call.direction === 'incoming') {
      return <CallReceived {...iconProps} />;
    } else {
      return <CallMissed {...iconProps} />;
    }
  };

  const getCallDuration = (call) => {
    if (call.duration === 0) {
      return call.direction === 'missed' ? 'Missed' : 'No answer';
    }
    
    const minutes = Math.floor(call.duration / 60);
    const seconds = call.duration % 60;
    
    if (minutes > 0) {
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    } else {
      return `${seconds}s`;
    }
  };

  const getCallTime = (call) => {
    try {
      return formatDistanceToNow(call.timestamp, { addSuffix: true });
    } catch (error) {
      return '';
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flex: 1, overflow: 'auto' }} className="custom-scrollbar">
        {calls.length === 0 ? (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="body2" color="text.secondary">
              No calls yet
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Your call history will appear here
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {calls.map((call) => (
              <ListItem
                key={call.id}
                button
                onClick={() => handleCallClick(call)}
                sx={{
                  '&:hover': {
                    bgcolor: 'action.hover'
                  }
                }}
              >
                <ListItemAvatar>
                  <Avatar src={call.user.avatar}>
                    {call.user.name.charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: call.direction === 'missed' ? 600 : 400,
                          color: call.direction === 'missed' ? 'error.main' : 'text.primary',
                          flex: 1,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {call.user.name}
                        {call.isGroupCall && (
                          <Typography
                            component="span"
                            variant="caption"
                            sx={{ ml: 1, opacity: 0.7 }}
                          >
                            ({call.participants} participants)
                          </Typography>
                        )}
                      </Typography>
                      {call.type === 'video' ? (
                        <VideoCall fontSize="small" color="action" />
                      ) : (
                        <Call fontSize="small" color="action" />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getCallIcon(call)}
                      <Typography variant="body2" color="text.secondary">
                        {getCallTime(call)} • {getCallDuration(call)}
                      </Typography>
                    </Box>
                  }
                />
                
                <IconButton
                  size="small"
                  onClick={(e) => handleCallMenuOpen(e, call)}
                  sx={{ opacity: 0.7 }}
                >
                  <MoreVert fontSize="small" />
                </IconButton>
              </ListItem>
            ))}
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
        onClick={() => {
          // TODO: Open new call dialog
          console.log('New call');
        }}
      >
        <Call />
      </Fab>

      {/* Call Context Menu */}
      <Menu
        anchorEl={callMenuAnchor}
        open={Boolean(callMenuAnchor)}
        onClose={handleCallMenuClose}
      >
        <MenuItem onClick={handleCallMenuClose}>
          <ListItemIcon>
            <Call fontSize="small" />
          </ListItemIcon>
          Call Back
        </MenuItem>
        <MenuItem onClick={handleCallMenuClose}>
          <ListItemIcon>
            <VideoCall fontSize="small" />
          </ListItemIcon>
          Video Call
        </MenuItem>
        <MenuItem onClick={handleCallMenuClose}>
          <ListItemIcon>
            <Info fontSize="small" />
          </ListItemIcon>
          Call Info
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleCallMenuClose} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          Delete Call
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default CallList;