'use strict';
const { randomUUID } = require('crypto');
const logger = require('../utils/logger');

/**
 * Assigns a unique X-Request-ID to every incoming request.
 * Logs method, URL, IP on entry and status + duration on finish.
 */
const requestLogger = (req, res, next) => {
  req.requestId = randomUUID();
  res.setHeader('X-Request-ID', req.requestId);

  const start = Date.now();
  const { method, originalUrl, ip } = req;

  logger.info('Request received', {
    requestId: req.requestId,
    method,
    url: originalUrl,
    ip,
  });

  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    logger[level]('Request completed', {
      requestId: req.requestId,
      method,
      url: originalUrl,
      status: res.statusCode,
      durationMs: duration,
    });
  });

  next();
};

module.exports = requestLogger;
