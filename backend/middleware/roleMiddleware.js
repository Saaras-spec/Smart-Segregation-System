/**
 * Role-based authorization middleware.
 * Usage: router.get('/admin-only', protect, authorizeRoles('admin'), handler)
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return next(new Error('Not authorized'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(`Access denied: requires ${allowedRoles.join(' or ')} role`)
      );
    }

    next();
  };
};

module.exports = { authorizeRoles };
