import React, { useState } from 'react';
import {
  Box,
  IconButton,
  Avatar,
  Typography,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Badge
} from '@mui/material';
import {
  Menu as MenuIcon,
  MoreVert,
  Person,
  Settings,
  Logout,
  DarkMode,
  LightMode
} from '@mui/icons-material';

import { useAuth } from '../../context/AuthContext';

const SidebarHeader = ({ onProfileClick, onSettingsClick, onToggleSidebar, isMobile }) => {
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleProfileClick = () => {
    onProfileClick();
    handleMenuClose();
  };

  const handleSettingsClick = () => {
    onSettingsClick();
    handleMenuClose();
  };

  const handleThemeToggle = () => {
    setIsDarkMode(!isDarkMode);
    // TODO: Implement theme toggle
    handleMenuClose();
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 2,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        minHeight: 70
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
        {isMobile && (
          <IconButton
            onClick={onToggleSidebar}
            sx={{ color: 'inherit' }}
          >
            <MenuIcon />
          </IconButton>
        )}
        
        <Tooltip title="Profile">
          <IconButton onClick={onProfileClick} sx={{ p: 0 }}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    bgcolor: user?.isOnline ? 'success.main' : 'grey.500',
                    border: '2px solid white'
                  }}
                />
              }
            >
              <Avatar
                src={user?.avatar}
                alt={user?.name}
                sx={{ width: 40, height: 40 }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
            </Badge>
          </IconButton>
        </Tooltip>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 500,
              fontSize: '1.1rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            WhatsApp Clone
          </Typography>
          <Typography
            variant="caption"
            sx={{
              opacity: 0.8,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {user?.name}
          </Typography>
        </Box>
      </Box>

      <IconButton
        onClick={handleMenuOpen}
        sx={{ color: 'inherit' }}
      >
        <MoreVert />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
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
          sx: {
            mt: 1,
            minWidth: 200
          }
        }}
      >
        <MenuItem onClick={handleProfileClick}>
          <ListItemIcon>
            <Person fontSize="small" />
          </ListItemIcon>
          <ListItemText>Profile</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleSettingsClick}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleThemeToggle}>
          <ListItemIcon>
            {isDarkMode ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
          </ListItemIcon>
          <ListItemText>
            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
          </ListItemText>
        </MenuItem>
        
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default SidebarHeader;