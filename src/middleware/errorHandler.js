'use strict';
const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');
const apiResponse = require('../utils/apiResponse');

/**
 * Global error handling middleware.
 * Catches all errors passed via next(err).
 * Maps custom AppErrors to proper HTTP codes.
 * In production, hides stack traces from clients.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const requestId = req.requestId || 'unknown';
  const isDev = process.env.NODE_ENV !== 'production';

  if (err instanceof AppError && err.isOperational) {
    // Known, expected errors
    logger.warn('Operational error', {
      requestId,
      code: err.code,
      message: err.message,
      statusCode: err.statusCode,
    });

    return apiResponse.error(
      res,
      err.message,
      err.statusCode,
      err.code,
      err.details || undefined,
    );
  }

  // Unknown / programmer errors — log full stack
  logger.error('Unhandled error', {
    requestId,
    message: err.message,
    stack: err.stack,
  });

  return apiResponse.error(
    res,
    isDev ? err.message : 'An unexpected error occurred',
    500,
    'INTERNAL_ERROR',
    isDev ? { stack: err.stack } : undefined,
  );
};

module.exports = errorHandler;
