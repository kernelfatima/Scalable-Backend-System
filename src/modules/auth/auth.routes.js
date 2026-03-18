'use strict';
const express = require('express');
const router = express.Router();
const controller = require('./auth.controller');
const validate = require('../../middleware/validate');
const { authLimiter } = require('../../middleware/rateLimiter');
const schemas = require('./auth.schema');

router.post('/register', authLimiter, validate(schemas.register), controller.register);
router.post('/login',    authLimiter, validate(schemas.login),    controller.login);
router.post('/refresh',  authLimiter, validate(schemas.refresh),  controller.refresh);
router.post('/logout',   authLimiter, validate(schemas.refresh),  controller.logout);

module.exports = router;
