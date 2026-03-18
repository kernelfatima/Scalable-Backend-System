'use strict';
const { ForbiddenError } = require('../utils/errors');

/**
 * RBAC middleware factory.
 * Usage: router.delete('/:id', authenticate, authorize('admin'), controller)
 * @param {...string} roles – accepted roles
 */
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new ForbiddenError('Authentication required before authorization'));
  }
  if (!roles.includes(req.user.role)) {
    return next(
      new ForbiddenError(`Role '${req.user.role}' is not allowed to perform this action`),
    );
  }
  next();
};

module.exports = authorize;
