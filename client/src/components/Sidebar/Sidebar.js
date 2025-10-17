import React, { useState } from 'react';
import {
  Box,
  Tabs,
  Tab,
  IconButton,
  Avatar,
  Typography,
  Badge,
  Tooltip
} from '@mui/material';
import {
  Chat,
  CameraAlt,
  Call,
  Settings,
  Menu,
  MoreVert
} from '@mui/icons-material';

import { useAuth } from '../../context/AuthContext';
import ChatList from './ChatList';
import StatusList from './StatusList';
import CallList from './CallList';
import SidebarHeader from './SidebarHeader';

const Sidebar = ({ activePanel, onPanelChange, onToggleSidebar, isMobile }) => {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  const handleTabChange = (event, newValue) => {
    const panels = ['chats', 'status', 'calls'];
    onPanelChange(panels[newValue]);
  };

  const getTabIndex = () => {
    const panels = ['chats', 'status', 'calls'];
    return panels.indexOf(activePanel);
  };

  const renderContent = () => {
    switch (activePanel) {
      case 'status':
        return <StatusList />;
      case 'calls':
        return <CallList />;
      default:
        return <ChatList />;
    }
  };

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper'
      }}
    >
      {/* Header */}
      <SidebarHeader
        onProfileClick={() => onPanelChange('profile')}
        onSettingsClick={() => onPanelChange('settings')}
        onToggleSidebar={onToggleSidebar}
        isMobile={isMobile}
      />

      {/* Tabs */}
      <Box
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper'
        }}
      >
        <Tabs
          value={getTabIndex()}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            '& .MuiTab-root': {
              minWidth: 0,
              px: 1,
              py: 1.5,
              fontSize: '0.875rem',
              fontWeight: 500
            }
          }}
        >
          <Tab
            icon={<Chat />}
            label="Chats"
            iconPosition="start"
            sx={{ gap: 1 }}
          />
          <Tab
            icon={
              <Badge badgeContent={0} color="secondary">
                <CameraAlt />
              </Badge>
            }
            label="Status"
            iconPosition="start"
            sx={{ gap: 1 }}
          />
          <Tab
            icon={<Call />}
            label="Calls"
            iconPosition="start"
            sx={{ gap: 1 }}
          />
        </Tabs>
      </Box>

      {/* Content */}
      <Box
        sx={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {renderContent()}
      </Box>
    </Box>
  );
};

export default Sidebar;