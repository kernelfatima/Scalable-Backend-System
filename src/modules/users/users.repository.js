'use strict';
const db = require('../../config/database');

const findById = async (id) => {
  const res = await db.query(
    'SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = $1 AND deleted_at IS NULL',
    [id],
  );
  return res.rows[0] || null;
};

const findAll = async ({ limit, offset }) => {
  const data = await db.query(
    `SELECT id, name, email, role, is_active, created_at FROM users WHERE deleted_at IS NULL
     ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
    [limit, offset],
  );
  const count = await db.query('SELECT COUNT(*) FROM users WHERE deleted_at IS NULL');
  return { rows: data.rows, total: parseInt(count.rows[0].count, 10) };
};

const updateById = async (id, fields) => {
  const keys = Object.keys(fields);
  if (!keys.length) return null;
  const setClause = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
  const values = keys.map((k) => fields[k]);
  const res = await db.query(
    `UPDATE users SET ${setClause} WHERE id = $1 AND deleted_at IS NULL
     RETURNING id, name, email, role, is_active, updated_at`,
    [id, ...values],
  );
  return res.rows[0] || null;
};

const softDelete = async (id) => {
  await db.query(
    'UPDATE users SET deleted_at = NOW() WHERE id = $1',
    [id],
  );
};

module.exports = { findById, findAll, updateById, softDelete };
