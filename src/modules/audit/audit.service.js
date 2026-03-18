'use strict';
const db = require('../../config/database');
const logger = require('../../utils/logger');

/**
 * Records a change to the audit_logs table.
 * Fire-and-forget — failures are logged but don't break the request.
 */
const log = async ({ userId, action, entity, entityId, oldData, newData, ipAddress }) => {
  try {
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id, old_data, new_data, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId || null,
        action,
        entity,
        entityId || null,
        oldData ? JSON.stringify(oldData) : null,
        newData ? JSON.stringify(newData) : null,
        ipAddress || null,
      ],
    );
  } catch (err) {
    logger.error('Failed to write audit log', { error: err.message, action, entity, entityId });
  }
};

module.exports = { log };
