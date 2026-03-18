'use strict';
const db = require('../../config/database');

const getOverviewMetrics = async () => {
  const [revenueRes, ordersRes, productsRes, usersRes] = await Promise.all([
    db.query(`SELECT SUM(total_amount) as total FROM orders WHERE status != 'cancelled'`),
    db.query(`SELECT COUNT(*) as count FROM orders`),
    db.query(`SELECT COUNT(*) as count FROM products`),
    db.query(`SELECT COUNT(*) as count FROM users WHERE role = 'customer'`)
  ]);

  return {
    totalRevenue: parseFloat(revenueRes.rows[0].total) || 0,
    totalOrders: parseInt(ordersRes.rows[0].count, 10),
    totalProducts: parseInt(productsRes.rows[0].count, 10),
    totalCustomers: parseInt(usersRes.rows[0].count, 10)
  };
};

const getSalesChartData = async () => {
  // Get revenue for the last 7 days
  const res = await db.query(`
    WITH dates AS (
        SELECT current_date - i AS date
        FROM generate_series(0, 6) i
    )
    SELECT 
        to_char(d.date, 'Mon DD') as name,
        COALESCE(SUM(o.total_amount), 0) as value
    FROM dates d
    LEFT JOIN orders o 
        ON DATE(o.created_at) = d.date 
        AND o.status != 'cancelled'
    GROUP BY d.date
    ORDER BY d.date ASC;
  `);

  return res.rows.map(row => ({
    name: row.name,
    value: parseFloat(row.value)
  }));
};

const getRecentOrders = async () => {
  const res = await db.query(`
    SELECT o.id, u.name as customer_name, o.total_amount, o.status, o.created_at
    FROM orders o
    JOIN users u ON u.id = o.user_id
    ORDER BY o.created_at DESC
    LIMIT 5
  `);
  return res.rows;
};

module.exports = { getOverviewMetrics, getSalesChartData, getRecentOrders };
