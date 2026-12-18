import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { authenticate, signToken } from '../middleware/auth.js';

const router = express.Router();

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role = 'donor',
      bloodType = 'O+',
      location,
      isAvailable = true,
      locationConsent = true,
      contactConsent = false,
      preferredContactMethod = 'in-app',
    } = req.body;

    if (!name?.trim() || !email?.trim() || !password || !phone?.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, phone, and password are required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters',
      });
    }

    if (!['donor', 'recipient'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Role must be donor or recipient',
      });
    }

    if (!BLOOD_TYPES.includes(bloodType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid blood type',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      password: hashedPassword,
      role,
      bloodType,
      isAvailable: role === 'donor' ? Boolean(isAvailable) : false,
      isActive: true,
      locationConsent: Boolean(locationConsent),
      contactConsent: Boolean(contactConsent),
      preferredContactMethod,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
      location: location || {
        lat: 28.6692,
        lng: 77.4538,
        address: 'Indirapuram',
        city: 'Ghaziabad',
        state: 'Uttar Pradesh',
        pincode: '201014',
        country: 'India',
      },
    });

    const token = signToken(user);
    return res.status(201).json({
      success: true,
      data: { user: user.toSafeJSON({ includePrivate: true }), token },
      message: 'Registration successful',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'This profile has been deactivated. Contact an administrator to reactivate.',
      });
    }

    const token = signToken(user);
    return res.json({
      success: true,
      data: { user: user.toSafeJSON({ includePrivate: true }), token },
      message: 'Login successful',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/me', authenticate, (req, res) => {
  return res.json({
    success: true,
    data: req.user.toSafeJSON({ includePrivate: true }),
  });
});

export default router;
