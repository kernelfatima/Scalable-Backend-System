'use strict';
const express = require('express');
const router = express.Router();
const controller = require('./categories.controller');
const authenticate = require('../../middleware/auth');
const authorize = require('../../middleware/authorize');
const Joi = require('joi');
const validate = require('../../middleware/validate');

const schema = { body: Joi.object({ name: Joi.string().min(2).max(100).required() }) };

router.get('/',    authenticate, controller.getAll);
router.get('/:id', authenticate, controller.getById);
router.post('/',   authenticate, authorize('admin'), validate(schema), controller.create);
router.put('/:id', authenticate, authorize('admin'), validate(schema), controller.update);
router.delete('/:id', authenticate, authorize('admin'), controller.remove);

module.exports = router;
