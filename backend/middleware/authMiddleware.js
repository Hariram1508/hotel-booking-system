const { verifyToken } = require('../utils/auth');

/**
 * Extract and verify a Bearer JWT from the Authorization header.
 */
const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ message: 'Invalid or expired session. Please sign in again.' });
  }

  req.user = payload;
  next();
};

/**
 * Require an authenticated user with the 'admin' role.
 */
const requireAdmin = (req, res, next) => {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    next();
  });
};

module.exports = { requireAuth, requireAdmin };
