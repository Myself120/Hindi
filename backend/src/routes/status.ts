import express from 'express';
import Status from '../models/Status';
import User from '../models/User';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = express.Router();

// Create status
router.post('/', authenticate, upload.single('media'), async (req: any, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Media file required' });
    }

    const { caption, backgroundColor } = req.body;
    const mediaType = req.file.mimetype.startsWith('image/') ? 'image' : 'video';
    
    const status = new Status({
      user: req.userId,
      mediaUrl: `/uploads/${req.file.destination.split('/').pop()}/${req.file.filename}`,
      mediaType,
      caption,
      backgroundColor,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    });

    await status.save();
    await status.populate('user', '-password');

    res.json(status);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get statuses from contacts
router.get('/', authenticate, async (req: any, res) => {
  try {
    const user = await User.findById(req.userId);
    
    const statuses = await Status.find({
      user: { $in: user.contacts },
      expiresAt: { $gt: new Date() }
    })
    .populate('user', '-password')
    .sort({ createdAt: -1 });

    res.json(statuses);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get my statuses
router.get('/my', authenticate, async (req: any, res) => {
  try {
    const statuses = await Status.find({
      user: req.userId,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    res.json(statuses);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// View status
router.post('/:statusId/view', authenticate, async (req: any, res) => {
  try {
    const status = await Status.findById(req.params.statusId);
    
    const alreadyViewed = status.viewedBy.some(
      v => v.user.toString() === req.userId
    );

    if (!alreadyViewed) {
      status.viewedBy.push({ user: req.userId, viewedAt: new Date() });
      await status.save();
    }

    res.json({ message: 'Status viewed' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete status
router.delete('/:statusId', authenticate, async (req: any, res) => {
  try {
    const status = await Status.findById(req.params.statusId);
    
    if (!status) {
      return res.status(404).json({ error: 'Status not found' });
    }

    if (status.user.toString() !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Status.findByIdAndDelete(req.params.statusId);
    res.json({ message: 'Status deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
