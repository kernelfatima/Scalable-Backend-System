'use strict';
const Joi = require('joi');

const create = {
  body: Joi.object({
    notes: Joi.string().max(500),
    items: Joi.array().items(
      Joi.object({
        productId: Joi.string().uuid().required(),
        quantity: Joi.number().integer().min(1).max(1000).required(),
      }),
    ).min(1).required(),
  }),
};

const updateStatus = {
  body: Joi.object({
    status: Joi.string()
      .valid('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')
      .required(),
  }),
};

const list = {
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    status: Joi.string().valid('pending', 'confirmed', 'shipped', 'delivered', 'cancelled'),
  }),
};

module.exports = { create, updateStatus, list };
