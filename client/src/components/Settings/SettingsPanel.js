import React from 'react';
import {
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Switch,
  Divider
} from '@mui/material';
import {
  ArrowBack,
  Notifications,
  Security,
  Palette,
  Storage,
  Help,
  Info
} from '@mui/icons-material';

const SettingsPanel = ({ onClose }) => {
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
        <Typography variant="h6">Settings</Typography>
      </Box>

      {/* Settings List */}
      <List>
        <ListItem>
          <ListItemIcon>
            <Notifications />
          </ListItemIcon>
          <ListItemText
            primary="Notifications"
            secondary="Message, group & call tones"
          />
          <Switch defaultChecked />
        </ListItem>

        <ListItem>
          <ListItemIcon>
            <Security />
          </ListItemIcon>
          <ListItemText
            primary="Privacy"
            secondary="Block contacts, disappearing messages"
          />
        </ListItem>

        <ListItem>
          <ListItemIcon>
            <Palette />
          </ListItemIcon>
          <ListItemText
            primary="Theme"
            secondary="Light, dark, system default"
          />
        </ListItem>

        <ListItem>
          <ListItemIcon>
            <Storage />
          </ListItemIcon>
          <ListItemText
            primary="Storage and data"
            secondary="Network usage, auto-download"
          />
        </ListItem>

        <Divider />

        <ListItem button>
          <ListItemIcon>
            <Help />
          </ListItemIcon>
          <ListItemText primary="Help" />
        </ListItem>

        <ListItem button>
          <ListItemIcon>
            <Info />
          </ListItemIcon>
          <ListItemText primary="About" />
        </ListItem>
      </List>
    </Box>
  );
};

export default SettingsPanel;