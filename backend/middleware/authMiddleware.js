const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Auth Middleware — JWT Verification
 * Reengineered from: func.php checkUser() which verified cookie-based session keys.
 *
 * Legacy: $_COOKIE['kimai_user'] + $_COOKIE['kimai_key'] matched against DB secure field
 * Modern: Bearer token in Authorization header, verified via JWT secret
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Extract Bearer token from Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized — no token provided' });
    }

    // Verify token signature and expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request (without password)
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized — user not found' });
    }

    if (!req.user.active) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized — invalid token' });
  }
};

module.exports = { protect };
