'use strict';
const rateLimit = require('express-rate-limit');
const config = require('../config/env');

const apiResponse = require('../utils/apiResponse');

const handler = (req, res) =>
  apiResponse.error(res, 'Too many requests, please try again later.', 429, 'RATE_LIMIT_EXCEEDED');

/** Global rate limiter — 100 req / 15 min */
const globalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

/** Strict limiter for auth routes — 10 req / 15 min */
const authLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.authMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

module.exports = { globalLimiter, authLimiter };
