'use strict';
const express = require('express');
const router = express.Router();
const controller = require('./products.controller');
const authenticate = require('../../middleware/auth');
const authorize = require('../../middleware/authorize');
const validate = require('../../middleware/validate');
const schemas = require('./products.schema');

router.get('/',     authenticate, validate(schemas.list),   controller.getAll);
router.get('/:id',  authenticate,                           controller.getById);
router.post('/',    authenticate, authorize('admin'), validate(schemas.create), controller.create);
router.put('/:id',  authenticate, authorize('admin'), validate(schemas.update), controller.update);
router.delete('/:id', authenticate, authorize('admin'), controller.remove);

// Reviews
router.post('/:id/reviews', authenticate, validate(schemas.addReview), controller.addReview);
router.get('/:id/reviews', controller.getReviews);

module.exports = router;
