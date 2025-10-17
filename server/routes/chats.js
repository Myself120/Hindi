const express = require('express');
const { body, validationResult } = require('express-validator');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/chats
// @desc    Get all chats for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const chats = await Chat.find({
      users: { $elemMatch: { $eq: req.user.id } }
    })
    .populate('users', 'name email phone avatar about isOnline lastSeen')
    .populate('latestMessage')
    .populate('groupAdmin', 'name avatar')
    .sort({ updatedAt: -1 });

    // Populate latest message sender
    await Message.populate(chats, {
      path: 'latestMessage.sender',
      select: 'name avatar'
    });

    res.json(chats);
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/chats
// @desc    Create or get one-on-one chat
// @access  Private
router.post('/', [
  body('userId').isMongoId().withMessage('Valid user ID is required')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId } = req.body;

    if (userId === req.user.id) {
      return res.status(400).json({ message: 'Cannot create chat with yourself' });
    }

    // Check if chat already exists
    let chat = await Chat.findOne({
      isGroupChat: false,
      users: { $all: [req.user.id, userId] }
    })
    .populate('users', 'name email phone avatar about isOnline lastSeen')
    .populate('latestMessage');

    if (chat) {
      return res.json(chat);
    }

    // Create new chat
    const chatData = {
      chatName: 'sender',
      isGroupChat: false,
      users: [req.user.id, userId]
    };

    chat = await Chat.create(chatData);
    chat = await Chat.findById(chat._id)
      .populate('users', 'name email phone avatar about isOnline lastSeen');

    res.status(201).json(chat);
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/chats/group
// @desc    Create group chat
// @access  Private
router.post('/group', [
  body('name').trim().isLength({ min: 1 }).withMessage('Group name is required'),
  body('users').isArray({ min: 1 }).withMessage('At least one user is required'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, users, description, avatar } = req.body;

    if (users.length < 1) {
      return res.status(400).json({ message: 'At least 2 users required for group chat' });
    }

    // Add creator to users array
    const allUsers = [...users, req.user.id];

    const groupChat = await Chat.create({
      chatName: name,
      users: allUsers,
      isGroupChat: true,
      groupAdmin: [req.user.id],
      groupDescription: description,
      groupAvatar: avatar,
      participants: allUsers.map(userId => ({
        user: userId,
        role: userId === req.user.id ? 'admin' : 'member',
        addedBy: req.user.id
      }))
    });

    const fullGroupChat = await Chat.findById(groupChat._id)
      .populate('users', 'name email phone avatar about isOnline lastSeen')
      .populate('groupAdmin', 'name avatar');

    res.status(201).json(fullGroupChat);
  } catch (error) {
    console.error('Create group chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/chats/:chatId/rename
// @desc    Rename group chat
// @access  Private
router.put('/:chatId/rename', [
  body('chatName').trim().isLength({ min: 1 }).withMessage('Chat name is required')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { chatName } = req.body;
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (!chat.isGroupChat) {
      return res.status(400).json({ message: 'Cannot rename individual chat' });
    }

    if (!chat.groupAdmin.includes(req.user.id)) {
      return res.status(403).json({ message: 'Only admins can rename group' });
    }

    const updatedChat = await Chat.findByIdAndUpdate(
      chatId,
      { chatName },
      { new: true }
    )
    .populate('users', 'name email phone avatar about isOnline lastSeen')
    .populate('groupAdmin', 'name avatar');

    res.json(updatedChat);
  } catch (error) {
    console.error('Rename chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/chats/:chatId/add
// @desc    Add user to group chat
// @access  Private
router.put('/:chatId/add', [
  body('userId').isMongoId().withMessage('Valid user ID is required')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId } = req.body;
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (!chat.isGroupChat) {
      return res.status(400).json({ message: 'Cannot add users to individual chat' });
    }

    if (!chat.groupAdmin.includes(req.user.id)) {
      return res.status(403).json({ message: 'Only admins can add users' });
    }

    if (chat.users.includes(userId)) {
      return res.status(400).json({ message: 'User already in group' });
    }

    const updatedChat = await Chat.findByIdAndUpdate(
      chatId,
      { 
        $push: { 
          users: userId,
          participants: {
            user: userId,
            role: 'member',
            addedBy: req.user.id
          }
        }
      },
      { new: true }
    )
    .populate('users', 'name email phone avatar about isOnline lastSeen')
    .populate('groupAdmin', 'name avatar');

    res.json(updatedChat);
  } catch (error) {
    console.error('Add user to chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/chats/:chatId/remove
// @desc    Remove user from group chat
// @access  Private
router.put('/:chatId/remove', [
  body('userId').isMongoId().withMessage('Valid user ID is required')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId } = req.body;
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (!chat.isGroupChat) {
      return res.status(400).json({ message: 'Cannot remove users from individual chat' });
    }

    // Allow user to remove themselves or admin to remove others
    if (userId !== req.user.id && !chat.groupAdmin.includes(req.user.id)) {
      return res.status(403).json({ message: 'Only admins can remove other users' });
    }

    if (!chat.users.includes(userId)) {
      return res.status(400).json({ message: 'User not in group' });
    }

    const updatedChat = await Chat.findByIdAndUpdate(
      chatId,
      { 
        $pull: { 
          users: userId,
          groupAdmin: userId,
          participants: { user: userId }
        }
      },
      { new: true }
    )
    .populate('users', 'name email phone avatar about isOnline lastSeen')
    .populate('groupAdmin', 'name avatar');

    res.json(updatedChat);
  } catch (error) {
    console.error('Remove user from chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/chats/:chatId
// @desc    Delete chat
// @access  Private
router.delete('/:chatId', auth, async (req, res) => {
  try {
    const { chatId } = req.params;
    
    const chat = await Chat.findById(chatId);
    
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (!chat.users.includes(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to delete this chat' });
    }

    // For group chats, only admin can delete
    if (chat.isGroupChat && !chat.groupAdmin.includes(req.user.id)) {
      return res.status(403).json({ message: 'Only group admin can delete group' });
    }

    // Delete all messages in the chat
    await Message.deleteMany({ chat: chatId });
    
    // Delete the chat
    await Chat.findByIdAndDelete(chatId);

    res.json({ message: 'Chat deleted successfully' });
  } catch (error) {
    console.error('Delete chat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;