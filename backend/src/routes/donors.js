import express from 'express';
import { User } from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { filterAndSortDonors } from '../utils/matching.js';

const router = express.Router();

// Preliminary matching search (blood group, availability, approximate distance)
router.get('/', async (req, res) => {
  try {
    const { bloodType, lat, lng, radius, availability, compatible } = req.query;
    const donors = await User.find({ role: 'donor', isActive: true });

    const location =
      lat !== undefined && lng !== undefined
        ? { lat: parseFloat(lat), lng: parseFloat(lng) }
        : null;

    const results = filterAndSortDonors(donors, {
      bloodType: bloodType || undefined,
      location,
      radiusKm: radius ? parseFloat(radius) : 50,
      onlyAvailable: availability === undefined ? true : availability === 'true',
      compatibleMode: compatible === 'true',
    });

    const items = results.map(({ donor, distance }) => ({
      ...donor.toSafeJSON({ includePrivate: false }),
      distance,
    }));

    return res.json({
      success: true,
      data: {
        items,
        total: items.length,
        page: 1,
        limit: items.length,
        totalPages: 1,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/compatible', async (req, res) => {
  try {
    const { bloodType = 'O+', lat, lng, radius = 20, availability = 'true' } = req.query;
    const donors = await User.find({ role: 'donor', isActive: true });

    const location =
      lat !== undefined && lng !== undefined
        ? { lat: parseFloat(lat), lng: parseFloat(lng) }
        : null;

    const results = filterAndSortDonors(donors, {
      bloodType,
      location,
      radiusKm: parseFloat(radius),
      onlyAvailable: availability !== 'false',
      compatibleMode: true,
    });

    const items = results.map(({ donor, distance }) => ({
      ...donor.toSafeJSON({ includePrivate: false }),
      distance,
    }));

    return res.json({ success: true, data: items });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.patch('/profile', authenticate, async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'phone',
      'bloodType',
      'location',
      'isAvailable',
      'isActive',
      'locationConsent',
      'contactConsent',
      'preferredContactMethod',
      'availabilitySchedule',
      'preferredHospitals',
      'lastDonation',
    ];

    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        req.user[key] = req.body[key];
      }
    }

    await req.user.save();
    return res.json({
      success: true,
      data: req.user.toSafeJSON({ includePrivate: true }),
      message: 'Profile updated successfully',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/deactivate', authenticate, async (req, res) => {
  try {
    req.user.isActive = false;
    req.user.isAvailable = false;
    await req.user.save();
    return res.json({
      success: true,
      message: 'Profile deactivated successfully',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const donor = await User.findById(req.params.id);
    if (!donor || !donor.isActive) {
      return res.status(404).json({ success: false, error: 'Donor not found' });
    }
    return res.json({
      success: true,
      data: donor.toSafeJSON({ includePrivate: false }),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
