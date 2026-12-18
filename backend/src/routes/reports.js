import express from 'express';
import { Report } from '../models/Report.js';
import { BloodRequest } from '../models/BloodRequest.js';
import { authenticate } from '../middleware/auth.js';
import { emitToAdmins } from '../socket.js';

const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  try {
    const { targetType, targetId, reason, description = '' } = req.body;
    if (!['request', 'user'].includes(targetType) || !targetId || !reason) {
      return res.status(400).json({
        success: false,
        error: 'targetType, targetId, and reason are required',
      });
    }

    const report = await Report.create({
      reporterId: req.user._id.toString(),
      reporterName: req.user.name,
      targetType,
      targetId,
      reason,
      description,
    });

    if (targetType === 'request') {
      await BloodRequest.findByIdAndUpdate(targetId, {
        $set: { isFlagged: true, flagReason: reason },
      });
    }

    emitToAdmins('report:created', report.toClientJSON());

    return res.status(201).json({
      success: true,
      data: report.toClientJSON(),
      message: 'Report submitted for administrator review',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
