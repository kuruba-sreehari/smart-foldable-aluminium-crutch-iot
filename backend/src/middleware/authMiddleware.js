const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../config/logger');

// Protect route with JWT authentication
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_crutchiq_jwt_key_2026');

      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
      }
      return next();
    } catch (error) {
      logger.error('JWT validation error: ', error);
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  // Device API Key fallback (useful for ESP32 posting data directly without full user JWT)
  const apiKey = req.headers['x-api-key'] || req.query.apiKey;
  if (apiKey && apiKey === process.env.ESP32_API_KEY) {
    // Treat as system/device request
    req.isDevice = true;
    return next();
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }
};

// Restrict access to specific roles
const restrictTo = (...roles) => {
  return (req, res, next) => {
    // If it's a verified hardware device request, allow access to telemetry routes
    if (req.isDevice) {
      return next();
    }

    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Role (${req.user ? req.user.role : 'none'}) is not authorized to access this resource` 
      });
    }
    next();
  };
};

module.exports = { protect, restrictTo };
