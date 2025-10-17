import express from 'express';
import Call from '../models/Call';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// Get call history
router.get('/', authenticate, async (req: any, res) => {
  try {
    const calls = await Call.find({
      $or: [{ caller: req.userId }, { receiver: req.userId }]
    })
    .populate('caller', '-password')
    .populate('receiver', '-password')
    .sort({ createdAt: -1 })
    .limit(100);

    res.json(calls);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create call
router.post('/', authenticate, async (req: any, res) => {
  try {
    const { receiver, callType } = req.body;

    const call = new Call({
      caller: req.userId,
      receiver,
      callType
    });

    await call.save();
    await call.populate('caller receiver', '-password');

    res.json(call);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update call status
router.put('/:callId', authenticate, async (req: any, res) => {
  try {
    const { status, startTime, endTime, duration } = req.body;
    
    const updates: any = {};
    if (status) updates.status = status;
    if (startTime) updates.startTime = startTime;
    if (endTime) updates.endTime = endTime;
    if (duration) updates.duration = duration;

    const call = await Call.findByIdAndUpdate(
      req.params.callId,
      updates,
      { new: true }
    ).populate('caller receiver', '-password');

    res.json(call);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
