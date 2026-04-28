import { verifyFirebaseToken } from '../config/firebase.js';
import User from '../models/User.model.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    // In dev mode without Firebase, use a mock user
    if (process.env.NODE_ENV === 'development' && token === 'dev-token') {
      req.user = { uid: 'dev-uid', email: 'dev@test.com' };
      return next();
    }

    const decoded = await verifyFirebaseToken(token);
    req.firebaseUser = decoded;

    // Attach DB user if exists
    const dbUser = await User.findOne({ firebaseUid: decoded.uid });
    if (dbUser) req.user = dbUser;

    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed: ' + error.message });
  }
};

export const requireRole = (role) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
  if (req.user.role !== role) {
    return res.status(403).json({ error: `Access denied. Required role: ${role}` });
  }
  next();
};
