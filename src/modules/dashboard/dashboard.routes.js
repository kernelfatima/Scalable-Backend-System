'use strict';
const express = require('express');
const router = express.Router();
const controller = require('./dashboard.controller');
const authenticate = require('../../middleware/auth');
const authorize = require('../../middleware/authorize');

router.get('/metrics', authenticate, authorize('admin'), controller.getMetrics);

module.exports = router;
