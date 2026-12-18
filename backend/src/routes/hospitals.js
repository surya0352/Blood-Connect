import express from 'express';
import { Hospital } from '../models/Hospital.js';
import { calculateDistanceKm } from '../utils/matching.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;
    let hospitals = await Hospital.find();

    if (lat !== undefined && lng !== undefined && radius !== undefined) {
      const origin = { lat: parseFloat(lat), lng: parseFloat(lng) };
      const maxKm = parseFloat(radius);
      hospitals = hospitals.filter((h) => {
        const dist = calculateDistanceKm(origin, h.location);
        return dist !== null && dist <= maxKm;
      });
    }

    return res.json({
      success: true,
      data: hospitals.map((h) => h.toClientJSON()),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
