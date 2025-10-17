const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/search
// @desc    Search users
// @access  Private
router.get('/search', auth, async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const users = await User.find({
      $and: [
        { _id: { $ne: req.user.id } },
        {
          $or: [
            { name: { $regex: query, $options: 'i' } },
            { email: { $regex: query, $options: 'i' } },
            { phone: { $regex: query, $options: 'i' } }
          ]
        }
      ]
    }).select('name email phone avatar about isOnline lastSeen').limit(20);

    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/contacts
// @desc    Get user contacts
// @access  Private
router.get('/contacts', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('contacts.user', 'name email phone avatar about isOnline lastSeen')
      .select('contacts');

    res.json(user.contacts);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/contacts
// @desc    Add contact
// @access  Private
router.post('/contacts', [
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  body('name').optional().trim().isLength({ min: 1 }).withMessage('Name cannot be empty')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId, name } = req.body;

    // Check if user exists
    const contactUser = await User.findById(userId);
    if (!contactUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already in contacts
    const user = await User.findById(req.user.id);
    const existingContact = user.contacts.find(contact => contact.user.toString() === userId);
    
    if (existingContact) {
      return res.status(400).json({ message: 'User already in contacts' });
    }

    // Add to contacts
    user.contacts.push({
      user: userId,
      name: name || contactUser.name
    });

    await user.save();

    // Populate the new contact
    await user.populate('contacts.user', 'name email phone avatar about isOnline lastSeen');
    
    const newContact = user.contacts[user.contacts.length - 1];
    res.status(201).json(newContact);
  } catch (error) {
    console.error('Add contact error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
  body('name').optional().trim().isLength({ min: 1 }).withMessage('Name cannot be empty'),
  body('about').optional().isLength({ max: 139 }).withMessage('About must be less than 140 characters'),
  body('avatar').optional().isURL().withMessage('Avatar must be a valid URL')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, about, avatar } = req.body;
    const updateFields = {};

    if (name) updateFields.name = name;
    if (about !== undefined) updateFields.about = about;
    if (avatar !== undefined) updateFields.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/settings
// @desc    Update user settings
// @access  Private
router.put('/settings', auth, async (req, res) => {
  try {
    const { settings } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { settings } },
      { new: true }
    ).select('-password');

    res.json(user.settings);
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/block
// @desc    Block/Unblock user
// @access  Private
router.post('/block', [
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  body('action').isIn(['block', 'unblock']).withMessage('Action must be block or unblock')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId, action } = req.body;
    const user = await User.findById(req.user.id);

    if (action === 'block') {
      if (!user.blockedUsers.includes(userId)) {
        user.blockedUsers.push(userId);
      }
    } else {
      user.blockedUsers = user.blockedUsers.filter(id => id.toString() !== userId);
    }

    await user.save();
    res.json({ message: `User ${action}ed successfully` });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;