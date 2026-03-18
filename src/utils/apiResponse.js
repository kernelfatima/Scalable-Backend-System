'use strict';

/**
 * Build a standardised JSON API response.
 * All responses follow the envelope pattern:
 *   { success, message, data, meta? }
 */

const success = (res, data = null, message = 'Success', statusCode = 200, meta = null) => {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
};

const created = (res, data, message = 'Created successfully') =>
  success(res, data, message, 201);

const paginated = (res, data, total, page, limit, message = 'Success') => {
  const meta = {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
  return success(res, data, message, 200, meta);
};

const error = (res, message = 'Something went wrong', statusCode = 500, code = 'INTERNAL_ERROR', details = null) => {
  const body = { success: false, message, code };
  if (details) body.details = details;
  return res.status(statusCode).json(body);
};

module.exports = { success, created, paginated, error };
