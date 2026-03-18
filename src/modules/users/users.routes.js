'use strict';
const express = require('express');
const router = express.Router();
const controller = require('./users.controller');
const authenticate = require('../../middleware/auth');
const authorize = require('../../middleware/authorize');
const validate = require('../../middleware/validate');
const schemas = require('./users.schema');

// Self routes
router.get('/me',  authenticate, controller.getMe);
router.put('/me',  authenticate, validate(schemas.updateMe), controller.updateMe);

// Admin routes
router.get('/',    authenticate, authorize('admin'), controller.getAllUsers);
router.get('/:id', authenticate, authorize('admin'), controller.getUserById);
router.delete('/:id', authenticate, authorize('admin'), controller.deleteUser);

module.exports = router;
