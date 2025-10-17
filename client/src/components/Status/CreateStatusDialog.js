import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography
} from '@mui/material';

const CreateStatusDialog = ({ open, onClose }) => {
  const [statusText, setStatusText] = useState('');

  const handleCreate = () => {
    // TODO: Implement status creation
    console.log('Creating status:', statusText);
    onClose();
    setStatusText('');
  };

  const handleClose = () => {
    onClose();
    setStatusText('');
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Create Status</DialogTitle>
      <DialogContent>
        <Box sx={{ py: 2 }}>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="What's on your mind?"
            value={statusText}
            onChange={(e) => setStatusText(e.target.value)}
            variant="outlined"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          onClick={handleCreate}
          variant="contained"
          disabled={!statusText.trim()}
        >
          Post Status
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateStatusDialog;