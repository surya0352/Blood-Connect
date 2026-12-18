import express from 'express';
import { User } from '../models/User.js';
import { BloodRequest } from '../models/BloodRequest.js';
import { Report } from '../models/Report.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', async (_req, res) => {
  try {
    const [
      totalDonors,
      availableDonors,
      totalRequesters,
      pendingRequests,
      inProgressRequests,
      fulfilledRequests,
      openReports,
    ] = await Promise.all([
      User.countDocuments({ role: 'donor' }),
      User.countDocuments({ role: 'donor', isAvailable: true, isActive: true }),
      User.countDocuments({ role: 'recipient' }),
      BloodRequest.countDocuments({ status: { $in: ['pending', 'matched', 'urgent'] } }),
      BloodRequest.countDocuments({ status: 'in-progress' }),
      BloodRequest.countDocuments({ status: 'completed' }),
      Report.countDocuments({ status: 'open' }),
    ]);

    return res.json({
      success: true,
      data: {
        totalDonors,
        availableDonors,
        totalRequesters,
        pendingRequests,
        inProgressRequests,
        fulfilledRequests,
        openReports,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/users', async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json({
      success: true,
      data: users.map((u) => u.toSafeJSON({ includePrivate: true })),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.patch('/users/:id', async (req, res) => {
  try {
    const { isActive, isVerified, isAvailable } = req.body;
    const updates = {};
    if (isActive !== undefined) updates.isActive = Boolean(isActive);
    if (isVerified !== undefined) updates.isVerified = Boolean(isVerified);
    if (isAvailable !== undefined) updates.isAvailable = Boolean(isAvailable);

    const user = await User.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    return res.json({
      success: true,
      data: user.toSafeJSON({ includePrivate: true }),
      message: 'User updated',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/requests', async (_req, res) => {
  try {
    const requests = await BloodRequest.find().sort({ createdAt: -1 });
    return res.json({
      success: true,
      data: requests.map((r) => r.toClientJSON({ viewerRole: 'admin' })),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/requests/:id', async (req, res) => {
  try {
    const deleted = await BloodRequest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }
    return res.json({ success: true, message: 'Request removed by administrator' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/reports', async (_req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    return res.json({
      success: true,
      data: reports.map((r) => r.toClientJSON()),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.patch('/reports/:id', async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: status || 'reviewed',
          adminNote: adminNote || '',
          reviewedBy: req.user._id.toString(),
        },
      },
      { new: true }
    );
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    return res.json({ success: true, data: report.toClientJSON(), message: 'Report updated' });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
