const express = require('express');
const { body, validationResult } = require('express-validator');
const Message = require('../models/Message');
const Chat = require('../models/Chat');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/messages/:chatId
// @desc    Get all messages for a chat
// @access  Private
router.get('/:chatId', auth, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Check if user is part of the chat
    const chat = await Chat.findById(chatId);
    if (!chat || !chat.users.includes(req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const messages = await Message.find({ 
      chat: chatId,
      $or: [
        { isDeleted: false },
        { isDeleted: true, deletedFor: { $ne: req.user.id } }
      ]
    })
    .populate('sender', 'name avatar')
    .populate('replyTo', 'content sender messageType')
    .populate('replyTo.sender', 'name')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    res.json(messages.reverse());
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/messages
// @desc    Send a message
// @access  Private
router.post('/', [
  body('chatId').isMongoId().withMessage('Valid chat ID is required'),
  body('content').optional().trim().isLength({ min: 1 }).withMessage('Content cannot be empty'),
  body('messageType').optional().isIn(['text', 'image', 'video', 'audio', 'document', 'voice', 'location', 'contact']).withMessage('Invalid message type')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { chatId, content, messageType = 'text', media, replyTo, location, contact } = req.body;

    // Check if user is part of the chat
    const chat = await Chat.findById(chatId);
    if (!chat || !chat.users.includes(req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Create message
    const messageData = {
      sender: req.user.id,
      content,
      chat: chatId,
      messageType,
      media,
      replyTo,
      location,
      contact
    };

    // Handle disappearing messages
    if (chat.groupSettings?.disappearingMessages?.enabled) {
      const duration = chat.groupSettings.disappearingMessages.duration * 60 * 60 * 1000; // Convert hours to milliseconds
      messageData.expiresAt = new Date(Date.now() + duration);
    }

    const message = await Message.create(messageData);

    // Update chat's latest message
    await Chat.findByIdAndUpdate(chatId, { latestMessage: message._id });

    // Populate message details
    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name avatar')
      .populate('replyTo', 'content sender messageType')
      .populate('replyTo.sender', 'name');

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/messages/:messageId/react
// @desc    Add/remove reaction to message
// @access  Private
router.put('/:messageId/react', [
  body('emoji').isLength({ min: 1, max: 10 }).withMessage('Valid emoji is required')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { messageId } = req.params;
    const { emoji } = req.body;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Check if user already reacted with this emoji
    const existingReaction = message.reactions.find(
      reaction => reaction.user.toString() === req.user.id && reaction.emoji === emoji
    );

    if (existingReaction) {
      // Remove reaction
      message.reactions = message.reactions.filter(
        reaction => !(reaction.user.toString() === req.user.id && reaction.emoji === emoji)
      );
    } else {
      // Add reaction
      message.reactions.push({
        user: req.user.id,
        emoji
      });
    }

    await message.save();

    const populatedMessage = await Message.findById(messageId)
      .populate('reactions.user', 'name avatar');

    res.json(populatedMessage);
  } catch (error) {
    console.error('React to message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/messages/:messageId/read
// @desc    Mark message as read
// @access  Private
router.put('/:messageId/read', auth, async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Check if already read by this user
    const alreadyRead = message.readBy.some(read => read.user.toString() === req.user.id);
    
    if (!alreadyRead) {
      message.readBy.push({
        user: req.user.id,
        readAt: new Date()
      });
      await message.save();
    }

    res.json({ message: 'Message marked as read' });
  } catch (error) {
    console.error('Mark message as read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/messages/:messageId/edit
// @desc    Edit message
// @access  Private
router.put('/:messageId/edit', [
  body('content').trim().isLength({ min: 1 }).withMessage('Content cannot be empty')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { messageId } = req.params;
    const { content } = req.body;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.sender.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Can only edit your own messages' });
    }

    // Add to edit history
    message.editHistory.push({
      content: message.content,
      editedAt: new Date()
    });

    message.content = content;
    message.isEdited = true;
    await message.save();

    const populatedMessage = await Message.findById(messageId)
      .populate('sender', 'name avatar');

    res.json(populatedMessage);
  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/messages/:messageId
// @desc    Delete message
// @access  Private
router.delete('/:messageId', auth, async (req, res) => {
  try {
    const { messageId } = req.params;
    const { deleteFor = 'me' } = req.query; // 'me' or 'everyone'

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.sender.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Can only delete your own messages' });
    }

    if (deleteFor === 'everyone') {
      // Delete for everyone (within 1 hour of sending)
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      if (message.createdAt < oneHourAgo) {
        return res.status(400).json({ message: 'Can only delete for everyone within 1 hour' });
      }
      
      message.isDeleted = true;
      message.content = '';
      message.media = undefined;
    } else {
      // Delete for me only
      if (!message.deletedFor.includes(req.user.id)) {
        message.deletedFor.push(req.user.id);
      }
    }

    await message.save();
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/messages/:messageId/forward
// @desc    Forward message
// @access  Private
router.post('/:messageId/forward', [
  body('chatIds').isArray({ min: 1 }).withMessage('At least one chat ID is required')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { messageId } = req.params;
    const { chatIds } = req.body;

    const originalMessage = await Message.findById(messageId);
    if (!originalMessage) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const forwardedMessages = [];

    for (const chatId of chatIds) {
      // Check if user is part of the chat
      const chat = await Chat.findById(chatId);
      if (!chat || !chat.users.includes(req.user.id)) {
        continue;
      }

      const forwardedMessage = await Message.create({
        sender: req.user.id,
        content: originalMessage.content,
        chat: chatId,
        messageType: originalMessage.messageType,
        media: originalMessage.media,
        forwardedFrom: messageId,
        location: originalMessage.location,
        contact: originalMessage.contact
      });

      // Update chat's latest message
      await Chat.findByIdAndUpdate(chatId, { latestMessage: forwardedMessage._id });

      forwardedMessages.push(forwardedMessage);
    }

    res.json({ 
      message: 'Messages forwarded successfully',
      forwardedCount: forwardedMessages.length
    });
  } catch (error) {
    console.error('Forward message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/messages/:messageId/star
// @desc    Star/Unstar message
// @access  Private
router.put('/:messageId/star', auth, async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const isStarred = message.isStarred.some(star => star.user.toString() === req.user.id);

    if (isStarred) {
      // Unstar
      message.isStarred = message.isStarred.filter(star => star.user.toString() !== req.user.id);
    } else {
      // Star
      message.isStarred.push({
        user: req.user.id,
        starredAt: new Date()
      });
    }

    await message.save();
    res.json({ message: isStarred ? 'Message unstarred' : 'Message starred' });
  } catch (error) {
    console.error('Star message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;