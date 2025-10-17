import express from 'express';
import Chat from '../models/Chat';
import Message from '../models/Message';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = express.Router();

// Get all chats for user
router.get('/', authenticate, async (req: any, res) => {
  try {
    const chats = await Chat.find({
      participants: req.userId
    })
    .populate('participants', '-password')
    .populate('admins', '-password')
    .populate('lastMessage')
    .sort({ lastMessageTime: -1 });

    res.json(chats);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create or get one-on-one chat
router.post('/direct/:userId', authenticate, async (req: any, res) => {
  try {
    const otherUserId = req.params.userId;
    
    // Check if chat already exists
    let chat = await Chat.findOne({
      isGroupChat: false,
      participants: { $all: [req.userId, otherUserId], $size: 2 }
    }).populate('participants', '-password');

    if (!chat) {
      chat = new Chat({
        isGroupChat: false,
        participants: [req.userId, otherUserId]
      });
      await chat.save();
      await chat.populate('participants', '-password');
    }

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create group chat
router.post('/group', authenticate, upload.single('chatAvatar'), async (req: any, res) => {
  try {
    const { chatName, participantIds, groupDescription } = req.body;
    const participants = JSON.parse(participantIds);

    if (!participants.includes(req.userId)) {
      participants.push(req.userId);
    }

    const chat = new Chat({
      isGroupChat: true,
      chatName,
      groupDescription,
      participants,
      admins: [req.userId],
      createdBy: req.userId,
      chatAvatar: req.file ? `/uploads/images/${req.file.filename}` : undefined
    });

    await chat.save();
    await chat.populate('participants', '-password');
    await chat.populate('admins', '-password');

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update group chat
router.put('/:chatId', authenticate, upload.single('chatAvatar'), async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    
    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    if (!chat.admins.includes(req.userId)) {
      return res.status(403).json({ error: 'Only admins can update group' });
    }

    const updates: any = {};
    if (req.body.chatName) updates.chatName = req.body.chatName;
    if (req.body.groupDescription) updates.groupDescription = req.body.groupDescription;
    if (req.file) updates.chatAvatar = `/uploads/images/${req.file.filename}`;

    const updatedChat = await Chat.findByIdAndUpdate(
      req.params.chatId,
      updates,
      { new: true }
    ).populate('participants', '-password').populate('admins', '-password');

    res.json(updatedChat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add participants to group
router.post('/:chatId/participants', authenticate, async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    
    if (!chat || !chat.isGroupChat) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!chat.admins.includes(req.userId)) {
      return res.status(403).json({ error: 'Only admins can add participants' });
    }

    const { participantIds } = req.body;
    
    for (const id of participantIds) {
      if (!chat.participants.includes(id)) {
        chat.participants.push(id);
      }
    }

    await chat.save();
    await chat.populate('participants', '-password');

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove participant from group
router.delete('/:chatId/participants/:userId', authenticate, async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    
    if (!chat || !chat.isGroupChat) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!chat.admins.includes(req.userId) && req.userId !== req.params.userId) {
      return res.status(403).json({ error: 'Only admins can remove participants' });
    }

    chat.participants = chat.participants.filter(id => id.toString() !== req.params.userId);
    chat.admins = chat.admins.filter(id => id.toString() !== req.params.userId);

    await chat.save();
    await chat.populate('participants', '-password');

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Make user admin
router.post('/:chatId/admins/:userId', authenticate, async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    
    if (!chat || !chat.isGroupChat) {
      return res.status(404).json({ error: 'Group not found' });
    }

    if (!chat.admins.includes(req.userId)) {
      return res.status(403).json({ error: 'Only admins can promote users' });
    }

    if (!chat.admins.includes(req.params.userId)) {
      chat.admins.push(req.params.userId);
      await chat.save();
    }

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Archive chat
router.post('/:chatId/archive', authenticate, async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    if (!chat.archivedBy.includes(req.userId)) {
      chat.archivedBy.push(req.userId);
      await chat.save();
    }
    res.json({ message: 'Chat archived' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Unarchive chat
router.delete('/:chatId/archive', authenticate, async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    chat.archivedBy = chat.archivedBy.filter(id => id.toString() !== req.userId);
    await chat.save();
    res.json({ message: 'Chat unarchived' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Mute chat
router.post('/:chatId/mute', authenticate, async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    if (!chat.mutedBy.includes(req.userId)) {
      chat.mutedBy.push(req.userId);
      await chat.save();
    }
    res.json({ message: 'Chat muted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Unmute chat
router.delete('/:chatId/mute', authenticate, async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    chat.mutedBy = chat.mutedBy.filter(id => id.toString() !== req.userId);
    await chat.save();
    res.json({ message: 'Chat unmuted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Pin chat
router.post('/:chatId/pin', authenticate, async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    if (!chat.pinnedBy.includes(req.userId)) {
      chat.pinnedBy.push(req.userId);
      await chat.save();
    }
    res.json({ message: 'Chat pinned' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Unpin chat
router.delete('/:chatId/pin', authenticate, async (req: any, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    chat.pinnedBy = chat.pinnedBy.filter(id => id.toString() !== req.userId);
    await chat.save();
    res.json({ message: 'Chat unpinned' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Set disappearing messages
router.put('/:chatId/disappearing', authenticate, async (req: any, res) => {
  try {
    const { time } = req.body; // in seconds
    const chat = await Chat.findById(req.params.chatId);
    
    if (chat.isGroupChat && !chat.admins.includes(req.userId)) {
      return res.status(403).json({ error: 'Only admins can change this setting' });
    }

    chat.disappearingMessagesTime = time;
    await chat.save();

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
