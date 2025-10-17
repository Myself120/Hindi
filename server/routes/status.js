const express = require('express');
const { body, validationResult } = require('express-validator');
const Status = require('../models/Status');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/status
// @desc    Get all status updates visible to user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('contacts.user');
    const contactIds = user.contacts.map(contact => contact.user._id);

    // Get status updates from contacts and user
    const statuses = await Status.find({
      $and: [
        { isActive: true },
        { expiresAt: { $gt: new Date() } },
        {
          $or: [
            { user: req.user.id }, // User's own status
            {
              $and: [
                { user: { $in: contactIds } },
                {
                  $or: [
                    { privacy: 'all' },
                    { privacy: 'contacts' },
                    { 
                      privacy: 'selected',
                      selectedContacts: req.user.id
                    },
                    {
                      privacy: 'except',
                      exceptContacts: { $ne: req.user.id }
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    })
    .populate('user', 'name avatar')
    .populate('viewedBy.user', 'name')
    .sort({ createdAt: -1 });

    // Group statuses by user
    const groupedStatuses = {};
    statuses.forEach(status => {
      const userId = status.user._id.toString();
      if (!groupedStatuses[userId]) {
        groupedStatuses[userId] = {
          user: status.user,
          statuses: [],
          hasUnviewed: false
        };
      }
      
      const hasViewed = status.viewedBy.some(view => view.user._id.toString() === req.user.id);
      if (!hasViewed && userId !== req.user.id) {
        groupedStatuses[userId].hasUnviewed = true;
      }
      
      groupedStatuses[userId].statuses.push(status);
    });

    res.json(Object.values(groupedStatuses));
  } catch (error) {
    console.error('Get statuses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/status
// @desc    Create new status
// @access  Private
router.post('/', [
  body('content').optional().trim(),
  body('statusType').isIn(['text', 'image', 'video']).withMessage('Invalid status type'),
  body('privacy').optional().isIn(['all', 'contacts', 'selected', 'except']).withMessage('Invalid privacy setting')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      content,
      media,
      backgroundColor,
      textColor,
      font,
      statusType,
      privacy = 'contacts',
      selectedContacts = [],
      exceptContacts = []
    } = req.body;

    // Validate content based on type
    if (statusType === 'text' && !content) {
      return res.status(400).json({ message: 'Text status requires content' });
    }

    if ((statusType === 'image' || statusType === 'video') && !media?.url) {
      return res.status(400).json({ message: 'Media status requires media URL' });
    }

    const status = await Status.create({
      user: req.user.id,
      content,
      media,
      backgroundColor,
      textColor,
      font,
      statusType,
      privacy,
      selectedContacts,
      exceptContacts
    });

    const populatedStatus = await Status.findById(status._id)
      .populate('user', 'name avatar');

    res.status(201).json(populatedStatus);
  } catch (error) {
    console.error('Create status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/status/:statusId/view
// @desc    Mark status as viewed
// @access  Private
router.put('/:statusId/view', auth, async (req, res) => {
  try {
    const { statusId } = req.params;

    const status = await Status.findById(statusId);
    if (!status) {
      return res.status(404).json({ message: 'Status not found' });
    }

    // Don't mark own status as viewed
    if (status.user.toString() === req.user.id) {
      return res.json({ message: 'Cannot view own status' });
    }

    // Check if already viewed
    const alreadyViewed = status.viewedBy.some(view => view.user.toString() === req.user.id);
    
    if (!alreadyViewed) {
      status.viewedBy.push({
        user: req.user.id,
        viewedAt: new Date()
      });
      await status.save();
    }

    res.json({ message: 'Status marked as viewed' });
  } catch (error) {
    console.error('View status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/status/my
// @desc    Get user's own statuses
// @access  Private
router.get('/my', auth, async (req, res) => {
  try {
    const statuses = await Status.find({
      user: req.user.id,
      isActive: true
    })
    .populate('viewedBy.user', 'name avatar')
    .sort({ createdAt: -1 });

    res.json(statuses);
  } catch (error) {
    console.error('Get my statuses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/status/:statusId
// @desc    Delete status
// @access  Private
router.delete('/:statusId', auth, async (req, res) => {
  try {
    const { statusId } = req.params;

    const status = await Status.findById(statusId);
    if (!status) {
      return res.status(404).json({ message: 'Status not found' });
    }

    if (status.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Can only delete your own status' });
    }

    status.isActive = false;
    await status.save();

    res.json({ message: 'Status deleted successfully' });
  } catch (error) {
    console.error('Delete status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/status/:statusId/viewers
// @desc    Get status viewers
// @access  Private
router.get('/:statusId/viewers', auth, async (req, res) => {
  try {
    const { statusId } = req.params;

    const status = await Status.findById(statusId)
      .populate('viewedBy.user', 'name avatar')
      .select('viewedBy user');

    if (!status) {
      return res.status(404).json({ message: 'Status not found' });
    }

    if (status.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Can only view viewers of your own status' });
    }

    res.json(status.viewedBy);
  } catch (error) {
    console.error('Get status viewers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;