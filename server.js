'use strict';
require('./src/config/env'); // Fail fast on missing env vars

const http = require('http');
const app = require('./src/app');
const logger = require('./src/utils/logger');
const { pool } = require('./src/config/database');

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

server.listen(PORT, async () => {
  logger.info(`🚀 Server running`, {
    port: PORT,
    env: process.env.NODE_ENV,
    pid: process.pid,
  });
});

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
const shutdown = async (signal) => {
  logger.info(`${signal} received — starting graceful shutdown`);

  server.close(async () => {
    logger.info('HTTP server closed — no new connections accepted');
    try {
      await pool.end();
      logger.info('Database pool closed — all connections released');
      process.exit(0);
    } catch (err) {
      logger.error('Error during shutdown', { error: err.message });
      process.exit(1);
    }
  });

  // Force exit if graceful shutdown takes > 10 seconds
  setTimeout(() => {
    logger.error('Graceful shutdown timed out — forcing exit');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

// ─── Unhandled Promise Rejections ─────────────────────────────────────────────
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: String(reason) });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception — shutting down', { error: err.message, stack: err.stack });
  process.exit(1);
});
