import React, { useState } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Fab,
  Badge,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider
} from '@mui/material';
import {
  Add,
  CameraAlt,
  Image,
  TextFields,
  MoreVert,
  Visibility,
  Delete
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import CreateStatusDialog from '../Status/CreateStatusDialog';

const StatusList = () => {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [fabMenuAnchor, setFabMenuAnchor] = useState(null);
  const [statusMenuAnchor, setStatusMenuAnchor] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);

  const { user } = useAuth();
  const { statuses, viewStatus } = useChat();

  const myStatuses = statuses.find(statusGroup => statusGroup.user._id === user.id);
  const contactStatuses = statuses.filter(statusGroup => statusGroup.user._id !== user.id);

  const handleFabClick = (event) => {
    setFabMenuAnchor(event.currentTarget);
  };

  const handleFabMenuClose = () => {
    setFabMenuAnchor(null);
  };

  const handleStatusClick = (statusGroup, statusIndex = 0) => {
    const status = statusGroup.statuses[statusIndex];
    if (statusGroup.user._id !== user.id) {
      viewStatus(status._id);
    }
    // TODO: Open status viewer
  };

  const handleStatusMenuOpen = (event, statusGroup) => {
    event.stopPropagation();
    setSelectedStatus(statusGroup);
    setStatusMenuAnchor(event.currentTarget);
  };

  const handleStatusMenuClose = () => {
    setStatusMenuAnchor(null);
    setSelectedStatus(null);
  };

  const getStatusTime = (statusGroup) => {
    if (statusGroup.statuses.length === 0) return '';
    const latestStatus = statusGroup.statuses[0];
    try {
      return formatDistanceToNow(new Date(latestStatus.createdAt), { addSuffix: true });
    } catch (error) {
      return '';
    }
  };

  const getStatusPreview = (statusGroup) => {
    if (statusGroup.statuses.length === 0) return '';
    const latestStatus = statusGroup.statuses[0];
    
    if (latestStatus.statusType === 'text') {
      return latestStatus.content || 'Text status';
    } else if (latestStatus.statusType === 'image') {
      return '📷 Photo';
    } else if (latestStatus.statusType === 'video') {
      return '🎥 Video';
    }
    
    return 'Status';
  };

  const hasUnviewedStatus = (statusGroup) => {
    if (statusGroup.user._id === user.id) return false;
    return statusGroup.hasUnviewed;
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flex: 1, overflow: 'auto' }} className="custom-scrollbar">
        <List sx={{ p: 0 }}>
          {/* My Status */}
          <ListItem
            button
            onClick={() => myStatuses ? handleStatusClick(myStatuses) : setShowCreateDialog(true)}
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              py: 2
            }}
          >
            <ListItemAvatar>
              <Box sx={{ position: 'relative' }}>
                <Avatar
                  src={user?.avatar}
                  sx={{
                    width: 56,
                    height: 56,
                    border: myStatuses ? 2 : 0,
                    borderColor: 'primary.main'
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </Avatar>
                {!myStatuses && (
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid white'
                    }}
                  >
                    <Add sx={{ fontSize: 12, color: 'white' }} />
                  </Box>
                )}
              </Box>
            </ListItemAvatar>
            
            <ListItemText
              primary={
                <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                  My status
                </Typography>
              }
              secondary={
                <Typography variant="body2" color="text.secondary">
                  {myStatuses ? getStatusTime(myStatuses) : 'Tap to add status update'}
                </Typography>
              }
            />
            
            {myStatuses && (
              <IconButton
                size="small"
                onClick={(e) => handleStatusMenuOpen(e, myStatuses)}
                sx={{ opacity: 0.7 }}
              >
                <MoreVert fontSize="small" />
              </IconButton>
            )}
          </ListItem>

          {/* Recent Updates Header */}
          {contactStatuses.length > 0 && (
            <ListItem sx={{ py: 1, bgcolor: 'background.default' }}>
              <ListItemText
                primary={
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                    RECENT UPDATES
                  </Typography>
                }
              />
            </ListItem>
          )}

          {/* Contact Statuses */}
          {contactStatuses.map((statusGroup) => (
            <ListItem
              key={statusGroup.user._id}
              button
              onClick={() => handleStatusClick(statusGroup)}
            >
              <ListItemAvatar>
                <Box
                  sx={{
                    p: 0.25,
                    borderRadius: '50%',
                    background: hasUnviewedStatus(statusGroup)
                      ? 'linear-gradient(45deg, #25d366 30%, #128c7e 90%)'
                      : 'linear-gradient(45deg, #ddd 30%, #bbb 90%)'
                  }}
                >
                  <Avatar
                    src={statusGroup.user.avatar}
                    sx={{
                      width: 50,
                      height: 50,
                      border: '2px solid white'
                    }}
                  >
                    {statusGroup.user.name.charAt(0).toUpperCase()}
                  </Avatar>
                </Box>
              </ListItemAvatar>
              
              <ListItemText
                primary={
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: hasUnviewedStatus(statusGroup) ? 600 : 400,
                      color: hasUnviewedStatus(statusGroup) ? 'text.primary' : 'text.secondary'
                    }}
                  >
                    {statusGroup.user.name}
                  </Typography>
                }
                secondary={
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                  >
                    {getStatusTime(statusGroup)}
                  </Typography>
                }
              />
              
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="caption" color="text.secondary">
                  {statusGroup.statuses.length > 1 && `${statusGroup.statuses.length}`}
                </Typography>
              </Box>
            </ListItem>
          ))}

          {contactStatuses.length === 0 && !myStatuses && (
            <Box sx={{ textAlign: 'center', p: 4 }}>
              <Typography variant="body2" color="text.secondary">
                No status updates yet
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Status updates from your contacts will appear here
              </Typography>
            </Box>
          )}
        </List>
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
        <CameraAlt />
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
          setShowCreateDialog(true);
          handleFabMenuClose();
        }}>
          <ListItemIcon>
            <TextFields fontSize="small" />
          </ListItemIcon>
          Text Status
        </MenuItem>
        <MenuItem onClick={handleFabMenuClose}>
          <ListItemIcon>
            <Image fontSize="small" />
          </ListItemIcon>
          Photo Status
        </MenuItem>
        <MenuItem onClick={handleFabMenuClose}>
          <ListItemIcon>
            <CameraAlt fontSize="small" />
          </ListItemIcon>
          Camera
        </MenuItem>
      </Menu>

      {/* Status Context Menu */}
      <Menu
        anchorEl={statusMenuAnchor}
        open={Boolean(statusMenuAnchor)}
        onClose={handleStatusMenuClose}
      >
        <MenuItem onClick={handleStatusMenuClose}>
          <ListItemIcon>
            <Visibility fontSize="small" />
          </ListItemIcon>
          View Details
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleStatusMenuClose} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <Delete fontSize="small" color="error" />
          </ListItemIcon>
          Delete Status
        </MenuItem>
      </Menu>

      {/* Create Status Dialog */}
      <CreateStatusDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
      />
    </Box>
  );
};

export default StatusList;