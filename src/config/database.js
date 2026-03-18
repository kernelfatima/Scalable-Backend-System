'use strict';
const { Pool } = require('pg');
const config = require('./env');
const logger = require('../utils/logger');

const pool = new Pool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.name,
  user: config.db.user,
  password: config.db.password,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  logger.error('Unexpected database pool error', { error: err.message });
});

/**
 * Execute a single SQL query using a pool client.
 * @param {string} text  – SQL statement
 * @param {Array}  params – Parameterized values
 */
async function query(text, params) {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;
  logger.debug('DB query executed', { text, duration, rows: result.rowCount });
  return result;
}

/**
 * Get a dedicated client for transactions.
 */
async function getClient() {
  const client = await pool.connect();
  return client;
}

/**
 * Ping the database to verify connectivity.
 */
async function ping() {
  const result = await pool.query('SELECT NOW() AS now');
  return result.rows[0].now;
}

module.exports = { query, getClient, ping, pool };
