/**
 * middleware/auth.js — JWT verification middleware.
 * Attach to any route that requires a logged-in worker or owner.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect — verifies the Bearer token in the Authorization header.
 * On success, attaches `req.user` for downstream controllers.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Not authenticated. Please log in.' });
    }

    const token = authHeader.split(' ')[1];

    // Throws if token is invalid or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Confirm user still exists and is active
    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'User no longer exists or has been deactivated.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
    next(err);
  }
};

/**
 * requireOwnerRole — ensures the authenticated user has the owner role.
 * Must come after `protect`.
 */
const requireOwnerRole = (req, res, next) => {
  if (req.user?.role !== 'owner') {
    return res.status(403).json({ error: 'Access denied. Owner role required.' });
  }
  next();
};

module.exports = { protect, requireOwnerRole };
