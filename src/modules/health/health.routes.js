'use strict';
const express = require('express');
const router = express.Router();
const { ping } = require('../../config/database');

router.get('/', async (req, res) => {
  const start = Date.now();
  let dbStatus = 'connected';
  let dbLatencyMs = null;

  try {
    await ping();
    dbLatencyMs = Date.now() - start;
  } catch {
    dbStatus = 'disconnected';
  }

  const memoryMB = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);

  res.json({
    success: true,
    message: 'OK',
    data: {
      status: dbStatus === 'connected' ? 'healthy' : 'degraded',
      environment: process.env.NODE_ENV,
      uptimeSeconds: Math.floor(process.uptime()),
      db: {
        status: dbStatus,
        latencyMs: dbLatencyMs,
      },
      memory: {
        heapUsedMB: parseFloat(memoryMB),
      },
      timestamp: new Date().toISOString(),
    },
  });
});

module.exports = router;
