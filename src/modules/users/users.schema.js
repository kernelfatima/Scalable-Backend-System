'use strict';
const Joi = require('joi');

const updateMe = {
  body: Joi.object({
    name: Joi.string().min(2).max(100),
  }).min(1),
};

module.exports = { updateMe };
