'use strict';
const Joi = require('joi');

const create = {
  body: Joi.object({
    name: Joi.string().min(2).max(200).required(),
    description: Joi.string().max(2000),
    price: Joi.number().positive().precision(2).required(),
    stock: Joi.number().integer().min(0).default(0),
    sku: Joi.string().max(100),
    categoryId: Joi.string().uuid(),
    image_url: Joi.string().uri().max(2000).allow(null, ''),
  }),
};

const update = {
  body: Joi.object({
    name: Joi.string().min(2).max(200),
    description: Joi.string().max(2000),
    price: Joi.number().positive().precision(2),
    stock: Joi.number().integer().min(0),
    sku: Joi.string().max(100),
    categoryId: Joi.string().uuid().allow(null),
    image_url: Joi.string().uri().max(2000).allow(null, ''),
    is_active: Joi.boolean(),
  }).min(1),
};

const list = {
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    categoryId: Joi.string().uuid(),
    search: Joi.string().max(100),
    sortBy: Joi.string().valid('name', 'price', 'stock', 'created_at'),
    sortOrder: Joi.string().valid('asc', 'desc'),
    minPrice: Joi.number().min(0),
    maxPrice: Joi.number().min(0)
  }),
};

const addReview = {
  body: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().max(1000).allow('', null),
  }),
};

module.exports = { create, update, list, addReview };
