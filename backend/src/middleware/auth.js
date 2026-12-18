import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const getSecret = () => process.env.JWT_SECRET || 'bloodconnect-dev-secret-change-in-production';

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    getSecret(),
    { expiresIn: '7d' }
  );
}

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, getSecret());
    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ success: false, error: 'User account not found' });
    }
    if (!user.isActive && user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Account is deactivated' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      const decoded = jwt.verify(token, getSecret());
      const user = await User.findById(decoded.sub);
      if (user) {
        req.user = user;
      }
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Forbidden: insufficient permissions' });
    }
    next();
  };
}
