'use strict';
const express = require('express');
const router = express.Router();
const controller = require('./orders.controller');
const authenticate = require('../../middleware/auth');
const authorize = require('../../middleware/authorize');
const validate = require('../../middleware/validate');
const schemas = require('./orders.schema');

router.post('/',                authenticate, validate(schemas.create),       controller.createOrder);
router.get('/',                 authenticate, validate(schemas.list),          controller.getOrders);
router.get('/:id',              authenticate,                                  controller.getOrder);
router.patch('/:id/status',     authenticate, authorize('admin'), validate(schemas.updateStatus), controller.updateStatus);

module.exports = router;
