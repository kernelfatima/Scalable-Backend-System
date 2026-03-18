'use strict';
const { ValidationError } = require('../utils/errors');

/**
 * Middleware factory that validates req against a Joi schema object.
 * @param {Object} schema – { body?, query?, params? } each being a Joi schema
 */
const validate = (schema) => (req, res, next) => {
  const errors = [];

  ['body', 'query', 'params'].forEach((key) => {
    if (schema[key]) {
      const { error } = schema[key].validate(req[key], { abortEarly: false });
      if (error) {
        error.details.forEach((d) => {
          errors.push({ field: d.path.join('.'), message: d.message.replace(/['"]/g, '') });
        });
      }
    }
  });

  if (errors.length > 0) {
    return next(new ValidationError('Validation failed', errors));
  }
  next();
};

module.exports = validate;
