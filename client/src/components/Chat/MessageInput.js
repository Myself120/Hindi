import React, { useState, useRef } from 'react';
import {
  Box,
  TextField,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Send,
  AttachFile,
  EmojiEmotions,
  Mic,
  Image,
  VideoFile,
  Description,
  Camera
} from '@mui/icons-material';

import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';

const MessageInput = ({ chat }) => {
  const [message, setMessage] = useState('');
  const [attachMenuAnchor, setAttachMenuAnchor] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef(null);
  
  const { sendMessage, uploadFile } = useChat();
  const { sendTyping } = useSocket();

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    await sendMessage(chat._id, {
      content: message.trim(),
      messageType: 'text'
    });

    setMessage('');
    sendTyping(chat._id, false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    
    // Send typing indicator
    if (e.target.value.trim()) {
      sendTyping(chat._id, true);
    } else {
      sendTyping(chat._id, false);
    }
  };

  const handleAttachMenuOpen = (event) => {
    setAttachMenuAnchor(event.currentTarget);
  };

  const handleAttachMenuClose = () => {
    setAttachMenuAnchor(null);
  };

  const handleFileUpload = async (file, messageType) => {
    try {
      const uploadResult = await uploadFile(file);
      if (uploadResult) {
        await sendMessage(chat._id, {
          messageType,
          media: uploadResult
        });
      }
    } catch (error) {
      console.error('File upload error:', error);
    }
    handleAttachMenuClose();
  };

  const handleFileSelect = (messageType) => {
    fileInputRef.current.accept = messageType === 'image' ? 'image/*' : 
                                  messageType === 'video' ? 'video/*' : '*/*';
    fileInputRef.current.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        handleFileUpload(file, messageType);
      }
    };
    fileInputRef.current.click();
  };

  const handleVoiceRecord = () => {
    // TODO: Implement voice recording
    setIsRecording(!isRecording);
    console.log('Voice recording:', !isRecording);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 1,
        p: 2,
        bgcolor: 'background.paper',
        borderTop: 1,
        borderColor: 'divider'
      }}
    >
      {/* Attach button */}
      <Tooltip title="Attach">
        <IconButton onClick={handleAttachMenuOpen}>
          <AttachFile />
        </IconButton>
      </Tooltip>

      {/* Message input */}
      <TextField
        fullWidth
        multiline
        maxRows={4}
        placeholder="Type a message..."
        value={message}
        onChange={handleInputChange}
        onKeyPress={handleKeyPress}
        variant="outlined"
        size="small"
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 20,
            bgcolor: 'background.default'
          }
        }}
        InputProps={{
          endAdornment: (
            <Tooltip title="Emoji">
              <IconButton size="small">
                <EmojiEmotions />
              </IconButton>
            </Tooltip>
          )
        }}
      />

      {/* Send/Voice button */}
      {message.trim() ? (
        <Tooltip title="Send">
          <IconButton onClick={handleSendMessage} color="primary">
            <Send />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title={isRecording ? "Stop recording" : "Record voice message"}>
          <IconButton 
            onClick={handleVoiceRecord}
            color={isRecording ? "error" : "default"}
          >
            <Mic />
          </IconButton>
        </Tooltip>
      )}

      {/* Attach menu */}
      <Menu
        anchorEl={attachMenuAnchor}
        open={Boolean(attachMenuAnchor)}
        onClose={handleAttachMenuClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
      >
        <MenuItem onClick={() => handleFileSelect('image')}>
          <ListItemIcon>
            <Image fontSize="small" />
          </ListItemIcon>
          <ListItemText>Photo</ListItemText>
        </MenuItem>

        <MenuItem onClick={() => handleFileSelect('video')}>
          <ListItemIcon>
            <VideoFile fontSize="small" />
          </ListItemIcon>
          <ListItemText>Video</ListItemText>
        </MenuItem>

        <MenuItem onClick={() => handleFileSelect('document')}>
          <ListItemIcon>
            <Description fontSize="small" />
          </ListItemIcon>
          <ListItemText>Document</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleAttachMenuClose}>
          <ListItemIcon>
            <Camera fontSize="small" />
          </ListItemIcon>
          <ListItemText>Camera</ListItemText>
        </MenuItem>
      </Menu>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: 'none' }}
      />
    </Box>
  );
};

export default MessageInput;