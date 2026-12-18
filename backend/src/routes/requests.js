import express from 'express';
import { BloodRequest } from '../models/BloodRequest.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { filterAndSortDonors, estimateTravelTime } from '../utils/matching.js';
import { emitToUser, emitToAdmins } from '../socket.js';

const router = express.Router();

const ALLOWED_STATUSES = ['pending', 'matched', 'in-progress', 'completed', 'cancelled', 'urgent'];

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { status, recipientId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (recipientId) query.recipientId = recipientId;

    const requests = await BloodRequest.find(query).sort({ createdAt: -1 });
    const viewerId = req.user?._id?.toString();
    const viewerRole = req.user?.role;

    return res.json({
      success: true,
      data: requests.map((r) => r.toClientJSON({ viewerId, viewerRole })),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Blood request not found' });
    }
    const viewerId = req.user?._id?.toString();
    const viewerRole = req.user?.role;
    return res.json({
      success: true,
      data: request.toClientJSON({ viewerId, viewerRole }),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/', optionalAuth, async (req, res) => {
  try {
    const {
      recipientId,
      recipientName,
      recipientPhone,
      recipientEmail,
      contactPreference = 'phone',
      patientName,
      bloodType,
      unitsNeeded,
      urgency = 'normal',
      location,
      hospitalName,
      hospitalAddress,
      doctorName,
      doctorContact,
      notes,
    } = req.body;

    if (!bloodType || !unitsNeeded || !location) {
      return res.status(400).json({
        success: false,
        error: 'bloodType, unitsNeeded, and location are required',
      });
    }

    const ownerId = req.user?._id?.toString() || recipientId || 'anonymous';
    const ownerName = req.user?.name || recipientName || 'Requester';
    const ownerPhone = recipientPhone || req.user?.phone || '';

    // Run preliminary donor matching on creation (blood group + available + distance sorted)
    const activeDonors = await User.find({ role: 'donor', isActive: true, isAvailable: true });
    const matches = filterAndSortDonors(activeDonors, {
      bloodType,
      location,
      radiusKm: 50,
      onlyAvailable: true,
      compatibleMode: false,
    })
      .filter(({ donor }) => donor._id.toString() !== ownerId)
      .slice(0, 10);

    const matchedDonors = matches.map(({ donor, distance }) => ({
      donorId: donor._id.toString(),
      donorName: donor.name,
      donorPhone: donor.phone,
      distance: distance ?? 0,
      estimatedTime: estimateTravelTime(distance),
      status: 'pending',
      contactShared: false,
      matchedAt: new Date(),
    }));

    const request = await BloodRequest.create({
      recipientId: ownerId,
      recipientName: ownerName,
      recipientPhone: ownerPhone,
      recipientEmail: recipientEmail || req.user?.email || '',
      contactPreference,
      patientName,
      bloodType,
      unitsNeeded,
      urgency,
      status: matchedDonors.length > 0 ? 'matched' : 'pending',
      location,
      hospitalName,
      hospitalAddress,
      doctorName,
      doctorContact,
      notes,
      matchedDonors,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // Notify matched donors in real time through Socket.IO + persist notification
    for (const match of matchedDonors) {
      const notif = await Notification.create({
        userId: match.donorId,
        type: 'match',
        title: `Urgent ${bloodType} Blood Request Nearby`,
        message: `${unitsNeeded} unit(s) needed at ${hospitalName || location.city} (${match.distance} km away).`,
        relatedId: request._id.toString(),
      });
      emitToUser(match.donorId, 'notification:new', notif.toClientJSON());
      emitToUser(match.donorId, 'request:matched', request.toClientJSON({ viewerId: match.donorId }));
    }

    emitToAdmins('request:created', request.toClientJSON({ viewerRole: 'admin' }));

    return res.status(201).json({
      success: true,
      data: request.toClientJSON({ viewerId: ownerId, viewerRole: req.user?.role }),
      message: 'Blood request created and matching donors notified',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Requester or Admin updates request status (pending, matched, in-progress, completed, cancelled)
router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    const { status } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status value' });
    }

    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    const userId = req.user._id.toString();
    if (request.recipientId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Only the requester or admin can update status' });
    }

    request.status = status;
    await request.save();

    // Notify accepted/pending donors about status change
    for (const match of request.matchedDonors || []) {
      const notif = await Notification.create({
        userId: match.donorId,
        type: 'request',
        title: `Request Status Updated: ${status}`,
        message: `Blood request for ${request.bloodType} at ${request.hospitalName || request.location.city} is now ${status}.`,
        relatedId: request._id.toString(),
      });
      emitToUser(match.donorId, 'notification:new', notif.toClientJSON());
      emitToUser(match.donorId, 'request:updated', request.toClientJSON({ viewerId: match.donorId }));
    }

    return res.json({
      success: true,
      data: request.toClientJSON({ viewerId: userId, viewerRole: req.user.role }),
      message: `Request marked as ${status}`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Donor responds as interested (accepted), unavailable, or declined with consent toggle
router.post('/:id/respond', authenticate, async (req, res) => {
  try {
    const { response, accept, shareContact = false, note = '' } = req.body;
    const normalizedResponse =
      response || (accept === true ? 'accepted' : accept === false ? 'declined' : null);

    const statusMap = {
      interested: 'accepted',
      accepted: 'accepted',
      unavailable: 'unavailable',
      declined: 'declined',
    };

    const mappedStatus = statusMap[normalizedResponse];
    if (!mappedStatus) {
      return res.status(400).json({
        success: false,
        error: 'Response must be interested (accepted), unavailable, or declined',
      });
    }

    const request = await BloodRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    const donorId = req.user._id.toString();
    let match = request.matchedDonors.find((m) => m.donorId === donorId);

    if (!match) {
      request.matchedDonors.push({
        donorId,
        donorName: req.user.name,
        donorPhone: req.user.phone,
        distance: 0,
        estimatedTime: '20 mins',
        status: mappedStatus,
        contactShared: mappedStatus === 'accepted' ? Boolean(shareContact) : false,
        note,
        matchedAt: new Date(),
        respondedAt: new Date(),
      });
    } else {
      match.status = mappedStatus;
      match.contactShared = mappedStatus === 'accepted' ? Boolean(shareContact) : false;
      match.note = note;
      match.respondedAt = new Date();
    }

    if (mappedStatus === 'accepted' && request.status === 'pending') {
      request.status = 'in-progress';
    } else if (mappedStatus === 'accepted' && request.status === 'matched') {
      request.status = 'in-progress';
    }

    await request.save();

    if (request.recipientId && request.recipientId !== 'anonymous') {
      const notif = await Notification.create({
        userId: request.recipientId,
        type: 'donation',
        title: `Donor Responded: ${mappedStatus === 'accepted' ? 'Interested' : mappedStatus}`,
        message: `${req.user.name} responded as ${mappedStatus === 'accepted' ? 'interested' : mappedStatus} for your ${request.bloodType} request.`,
        relatedId: request._id.toString(),
      });
      emitToUser(request.recipientId, 'notification:new', notif.toClientJSON());
      emitToUser(
        request.recipientId,
        'request:updated',
        request.toClientJSON({ viewerId: request.recipientId })
      );
    }

    return res.json({
      success: true,
      data: request.toClientJSON({ viewerId: donorId, viewerRole: req.user.role }),
      message: 'Response recorded',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
