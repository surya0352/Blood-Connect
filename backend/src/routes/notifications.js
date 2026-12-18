import express from 'express';
import { Notification } from '../models/Notification.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id.toString() }).sort({
      createdAt: -1,
    });
    return res.json({
      success: true,
      data: notifications.map((n) => n.toClientJSON()),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.patch('/read-all', authenticate, async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id.toString(), isRead: false },
      { $set: { isRead: true } }
    );
    return res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.patch('/:id/read', authenticate, async (req, res) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id.toString() },
      { $set: { isRead: true } },
      { new: true }
    );
    if (!notif) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }
    return res.json({ success: true, data: notif.toClientJSON() });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
