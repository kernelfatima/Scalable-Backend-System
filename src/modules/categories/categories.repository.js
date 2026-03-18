'use strict';
const db = require('../../config/database');

const findAll = async () => {
  const res = await db.query('SELECT * FROM categories ORDER BY name ASC');
  return res.rows;
};

const findById = async (id) => {
  const res = await db.query('SELECT * FROM categories WHERE id = $1', [id]);
  return res.rows[0] || null;
};

const findBySlug = async (slug) => {
  const res = await db.query('SELECT * FROM categories WHERE slug = $1', [slug]);
  return res.rows[0] || null;
};

const create = async ({ name, slug }) => {
  const res = await db.query(
    'INSERT INTO categories (name, slug) VALUES ($1, $2) RETURNING *',
    [name, slug],
  );
  return res.rows[0];
};

const updateById = async (id, fields) => {
  const keys = Object.keys(fields);
  const setClause = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
  const res = await db.query(
    `UPDATE categories SET ${setClause} WHERE id = $1 RETURNING *`,
    [id, ...keys.map((k) => fields[k])],
  );
  return res.rows[0] || null;
};

const deleteById = async (id) => {
  await db.query('DELETE FROM categories WHERE id = $1', [id]);
};

module.exports = { findAll, findById, findBySlug, create, updateById, deleteById };
