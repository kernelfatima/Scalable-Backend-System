'use strict';
const db = require('../../config/database');

const findByEmail = async (email) => {
  const result = await db.query(
    'SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL',
    [email],
  );
  return result.rows[0] || null;
};

const findById = async (id) => {
  const result = await db.query(
    'SELECT id, name, email, role, is_active, created_at FROM users WHERE id = $1 AND deleted_at IS NULL',
    [id],
  );
  return result.rows[0] || null;
};

const createUser = async ({ name, email, passwordHash, role = 'customer' }) => {
  const result = await db.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at`,
    [name, email, passwordHash, role],
  );
  return result.rows[0];
};

const saveRefreshToken = async (userId, token, expiresAt) => {
  await db.query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, token, expiresAt],
  );
};

const findRefreshToken = async (token) => {
  const result = await db.query(
    `SELECT rt.*, u.role, u.email, u.is_active
     FROM refresh_tokens rt
     JOIN users u ON u.id = rt.user_id
     WHERE rt.token = $1 AND rt.expires_at > NOW()`,
    [token],
  );
  return result.rows[0] || null;
};

const deleteRefreshToken = async (token) => {
  await db.query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
};

const deleteAllUserTokens = async (userId) => {
  await db.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
};

module.exports = {
  findByEmail,
  findById,
  createUser,
  saveRefreshToken,
  findRefreshToken,
  deleteRefreshToken,
  deleteAllUserTokens,
};
