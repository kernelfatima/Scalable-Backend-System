'use strict';
const db = require('../../config/database');

const createOrder = async (client, { userId, notes, totalAmount }) => {
  const res = await client.query(
    `INSERT INTO orders (user_id, notes, total_amount) VALUES ($1, $2, $3) RETURNING *`,
    [userId, notes || null, totalAmount],
  );
  return res.rows[0];
};

const createOrderItem = async (client, { orderId, productId, quantity, unitPrice }) => {
  const totalPrice = unitPrice * quantity;
  const res = await client.query(
    `INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [orderId, productId, quantity, unitPrice, totalPrice],
  );
  return res.rows[0];
};

const findById = async (id, userId, role) => {
  // Admin sees all, customer sees only their own
  const condition = role === 'admin' ? '' : 'AND o.user_id = $2';
  const params = role === 'admin' ? [id] : [id, userId];

  const res = await db.query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
     FROM orders o JOIN users u ON u.id = o.user_id
     WHERE o.id = $1 ${condition}`,
    params,
  );
  if (!res.rows[0]) return null;

  const order = res.rows[0];
  const items = await db.query(
    `SELECT oi.*, p.name AS product_name, p.sku
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = $1`,
    [id],
  );
  order.items = items.rows;
  return order;
};

const findAll = async ({ userId, role, status, limit, offset }) => {
  const conditions = [];
  const values = [];
  let idx = 1;

  if (role !== 'admin') {
    conditions.push(`o.user_id = $${idx++}`);
    values.push(userId);
  }
  if (status) {
    conditions.push(`o.status = $${idx++}`);
    values.push(status);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const countRes = await db.query(`SELECT COUNT(*) FROM orders o ${where}`, values);
  const dataRes = await db.query(
    `SELECT o.*, u.name AS customer_name
     FROM orders o JOIN users u ON u.id = o.user_id
     ${where}
     ORDER BY 
       CASE o.status
         WHEN 'pending' THEN 1
         WHEN 'confirmed' THEN 2
         WHEN 'shipped' THEN 3
         WHEN 'delivered' THEN 4
         WHEN 'cancelled' THEN 5
         ELSE 6
       END,
       o.created_at DESC
     LIMIT $${idx} OFFSET $${idx + 1}`,
    [...values, limit, offset],
  );

  return { rows: dataRes.rows, total: parseInt(countRes.rows[0].count, 10) };
};

const updateStatus = async (id, status) => {
  const res = await db.query(
    `UPDATE orders SET status = $2 WHERE id = $1 RETURNING *`,
    [id, status],
  );
  return res.rows[0] || null;
};

module.exports = { createOrder, createOrderItem, findById, findAll, updateStatus };
