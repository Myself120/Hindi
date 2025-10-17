import express from 'express';
import Message from '../models/Message';
import Chat from '../models/Chat';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = express.Router();

// Get messages for a chat
router.get('/:chatId', authenticate, async (req: any, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    
    const messages = await Message.find({
      chat: req.params.chatId,
      deletedFor: { $ne: req.userId }
    })
    .populate('sender', '-password')
    .populate('replyTo')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(skip));

    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Send message
router.post('/', authenticate, upload.single('media'), async (req: any, res) => {
  try {
    const { chatId, content, messageType, replyTo, isForwarded } = req.body;

    const message = new Message({
      sender: req.userId,
      chat: chatId,
      content,
      messageType: messageType || 'text',
      replyTo: replyTo || undefined,
      isForwarded: isForwarded || false
    });

    if (req.file) {
      message.mediaUrl = `/uploads/${req.file.destination.split('/').pop()}/${req.file.filename}`;
      message.mediaSize = req.file.size;
      message.fileName = req.file.originalname;
    }

    await message.save();
    await message.populate('sender', '-password');

    // Update chat's last message
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: message._id,
      lastMessageTime: message.createdAt
    });

    res.json(message);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete message
router.delete('/:messageId', authenticate, async (req: any, res) => {
  try {
    const { deleteForEveryone } = req.query;
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    if (deleteForEveryone === 'true') {
      if (message.sender.toString() !== req.userId) {
        return res.status(403).json({ error: 'Can only delete your own messages for everyone' });
      }
      await Message.findByIdAndDelete(req.params.messageId);
    } else {
      if (!message.deletedFor.includes(req.userId)) {
        message.deletedFor.push(req.userId);
        await message.save();
      }
    }

    res.json({ message: 'Message deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Star message
router.post('/:messageId/star', authenticate, async (req: any, res) => {
  try {
    const message = await Message.findById(req.params.messageId);
    if (!message.starred.includes(req.userId)) {
      message.starred.push(req.userId);
      await message.save();
    }
    res.json({ message: 'Message starred' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Unstar message
router.delete('/:messageId/star', authenticate, async (req: any, res) => {
  try {
    const message = await Message.findById(req.params.messageId);
    message.starred = message.starred.filter(id => id.toString() !== req.userId);
    await message.save();
    res.json({ message: 'Message unstarred' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get starred messages
router.get('/starred/all', authenticate, async (req: any, res) => {
  try {
    const messages = await Message.find({
      starred: req.userId
    })
    .populate('sender', '-password')
    .populate('chat')
    .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add reaction
router.post('/:messageId/reaction', authenticate, async (req: any, res) => {
  try {
    const { emoji } = req.body;
    const message = await Message.findById(req.params.messageId);

    const existingReaction = message.reactions.find(
      r => r.user.toString() === req.userId
    );

    if (existingReaction) {
      existingReaction.emoji = emoji;
    } else {
      message.reactions.push({ user: req.userId, emoji });
    }

    await message.save();
    res.json(message);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Remove reaction
router.delete('/:messageId/reaction', authenticate, async (req: any, res) => {
  try {
    const message = await Message.findById(req.params.messageId);
    message.reactions = message.reactions.filter(r => r.user.toString() !== req.userId);
    await message.save();
    res.json(message);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Search messages
router.get('/search/:chatId', authenticate, async (req: any, res) => {
  try {
    const { query } = req.query;
    
    const messages = await Message.find({
      chat: req.params.chatId,
      content: { $regex: query, $options: 'i' },
      deletedFor: { $ne: req.userId }
    })
    .populate('sender', '-password')
    .sort({ createdAt: -1 })
    .limit(50);

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
