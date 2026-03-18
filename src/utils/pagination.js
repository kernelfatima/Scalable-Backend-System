'use strict';

/**
 * Extract and validate pagination params from query string.
 * Returns { page, limit, offset } for use in SQL queries.
 */
const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

/**
 * Build ORDER BY clause from query params.
 * @param {string} sortBy    – field name from query
 * @param {string} sortOrder – 'asc' | 'desc'
 * @param {Array}  allowed   – whitelist of allowed sort fields
 */
const getSortClause = (sortBy, sortOrder, allowed = []) => {
  const field = allowed.includes(sortBy) ? sortBy : allowed[0] || 'created_at';
  const order = sortOrder && sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  return `ORDER BY ${field} ${order}`;
};

module.exports = { getPagination, getSortClause };
