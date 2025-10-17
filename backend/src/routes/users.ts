import express from 'express';
import User from '../models/User';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = express.Router();

// Update profile
router.put('/profile', authenticate, upload.single('avatar'), async (req: any, res) => {
  try {
    const updates: any = {};
    
    if (req.body.name) updates.name = req.body.name;
    if (req.body.about) updates.about = req.body.about;
    if (req.file) updates.avatar = `/uploads/images/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      req.userId,
      updates,
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update privacy settings
router.put('/privacy', authenticate, async (req: any, res) => {
  try {
    const { lastSeen, profilePhoto, about, readReceipts } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      { 
        'privacy.lastSeen': lastSeen,
        'privacy.profilePhoto': profilePhoto,
        'privacy.about': about,
        'privacy.readReceipts': readReceipts
      },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Search users
router.get('/search', authenticate, async (req: any, res) => {
  try {
    const { query } = req.query;
    
    const users = await User.find({
      _id: { $ne: req.userId },
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { phoneNumber: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } }
      ]
    }).select('-password').limit(20);

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user by ID
router.get('/:userId', authenticate, async (req: any, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add contact
router.post('/contacts/:userId', authenticate, async (req: any, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user.contacts.includes(req.params.userId)) {
      user.contacts.push(req.params.userId);
      await user.save();
    }
    res.json({ message: 'Contact added' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get contacts
router.get('/contacts/list', authenticate, async (req: any, res) => {
  try {
    const user = await User.findById(req.userId).populate('contacts', '-password');
    res.json(user.contacts);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Block user
router.post('/block/:userId', authenticate, async (req: any, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user.blockedUsers.includes(req.params.userId)) {
      user.blockedUsers.push(req.params.userId);
      await user.save();
    }
    res.json({ message: 'User blocked' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Unblock user
router.delete('/block/:userId', authenticate, async (req: any, res) => {
  try {
    const user = await User.findById(req.userId);
    user.blockedUsers = user.blockedUsers.filter(id => id.toString() !== req.params.userId);
    await user.save();
    res.json({ message: 'User unblocked' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
