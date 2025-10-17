import React, { useState } from 'react';
import { Box, useTheme, useMediaQuery } from '@mui/material';

import Sidebar from '../components/Sidebar/Sidebar';
import ChatArea from '../components/Chat/ChatArea';
import WelcomeScreen from '../components/Chat/WelcomeScreen';
import ProfilePanel from '../components/Profile/ProfilePanel';
import SettingsPanel from '../components/Settings/SettingsPanel';
import StatusPanel from '../components/Status/StatusPanel';
import CallPanel from '../components/Call/CallPanel';

import { useChat } from '../context/ChatContext';

const Dashboard = () => {
  const [activePanel, setActivePanel] = useState('chats'); // chats, status, calls, profile, settings
  const [showSidebar, setShowSidebar] = useState(true);
  
  const { activeChat } = useChat();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handlePanelChange = (panel) => {
    setActivePanel(panel);
  };

  const toggleSidebar = () => {
    setShowSidebar(!showSidebar);
  };

  const renderMainContent = () => {
    if (activePanel === 'profile') {
      return <ProfilePanel onClose={() => setActivePanel('chats')} />;
    }
    
    if (activePanel === 'settings') {
      return <SettingsPanel onClose={() => setActivePanel('chats')} />;
    }
    
    if (activePanel === 'status') {
      return <StatusPanel />;
    }
    
    if (activePanel === 'calls') {
      return <CallPanel />;
    }

    // Default chat view
    return activeChat ? <ChatArea /> : <WelcomeScreen />;
  };

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        bgcolor: 'background.default',
        overflow: 'hidden'
      }}
    >
      {/* Sidebar */}
      <Box
        sx={{
          width: isMobile ? (showSidebar ? '100%' : 0) : showSidebar ? 350 : 0,
          minWidth: isMobile ? (showSidebar ? '100%' : 0) : showSidebar ? 350 : 0,
          transition: 'width 0.3s ease, min-width 0.3s ease',
          overflow: 'hidden',
          borderRight: showSidebar ? 1 : 0,
          borderColor: 'divider',
          position: isMobile ? 'absolute' : 'relative',
          zIndex: isMobile ? 1000 : 1,
          height: '100%',
          bgcolor: 'background.paper'
        }}
      >
        {showSidebar && (
          <Sidebar
            activePanel={activePanel}
            onPanelChange={handlePanelChange}
            onToggleSidebar={toggleSidebar}
            isMobile={isMobile}
          />
        )}
      </Box>

      {/* Main Content Area */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {renderMainContent()}
      </Box>

      {/* Mobile overlay when sidebar is open */}
      {isMobile && showSidebar && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999
          }}
          onClick={toggleSidebar}
        />
      )}
    </Box>
  );
};

export default Dashboard;