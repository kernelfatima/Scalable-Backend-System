'use strict';
const db = require('../../config/database');

const findAll = async ({ limit, offset, categoryId, search, minPrice, maxPrice, sortClause }) => {
  const conditions = ['p.deleted_at IS NULL', 'p.is_active = TRUE'];
  const values = [];
  let idx = 1;

  if (categoryId) {
    conditions.push(`p.category_id = $${idx++}`);
    values.push(categoryId);
  }
  if (minPrice !== undefined) {
    conditions.push(`p.price >= $${idx++}`);
    values.push(minPrice);
  }
  if (maxPrice !== undefined) {
    conditions.push(`p.price <= $${idx++}`);
    values.push(maxPrice);
  }
  if (search) {
    conditions.push(`(p.name ILIKE $${idx} OR p.description ILIKE $${idx})`);
    values.push(`%${search}%`);
    idx++;
  }

  const where = `WHERE ${conditions.join(' AND ')}`;
  const countRes = await db.query(
    `SELECT COUNT(*) FROM products p ${where}`,
    values,
  );

  const dataRes = await db.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     ${where}
     ${sortClause}
     LIMIT $${idx} OFFSET $${idx + 1}`,
    [...values, limit, offset],
  );

  return { rows: dataRes.rows, total: parseInt(countRes.rows[0].count, 10) };
};

const findById = async (id) => {
  const res = await db.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.id = $1 AND p.deleted_at IS NULL`,
    [id],
  );
  return res.rows[0] || null;
};

const create = async ({ name, description, price, stock, sku, categoryId, image_url }) => {
  const res = await db.query(
    `INSERT INTO products (name, description, price, stock, sku, category_id, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [name, description, price, stock, sku || null, categoryId || null, image_url || null],
  );
  return res.rows[0];
};

const updateById = async (id, fields) => {
  const keys = Object.keys(fields);
  if (!keys.length) return null;
  const setClause = keys.map((k, i) => `${k} = $${i + 2}`).join(', ');
  const res = await db.query(
    `UPDATE products SET ${setClause} WHERE id = $1 AND deleted_at IS NULL RETURNING *`,
    [id, ...keys.map((k) => fields[k])],
  );
  return res.rows[0] || null;
};

const softDelete = async (id) => {
  await db.query('UPDATE products SET deleted_at = NOW() WHERE id = $1', [id]);
};

const decrementStock = async (client, productId, qty) => {
  const res = await client.query(
    `UPDATE products SET stock = stock - $2 WHERE id = $1 AND stock >= $2 RETURNING id, stock`,
    [productId, qty],
  );
  return res.rows[0] || null;
};

const addReview = async (productId, userId, rating, comment) => {
  const res = await db.query(
    `INSERT INTO reviews (product_id, user_id, rating, comment)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [productId, userId, rating, comment]
  );
  return res.rows[0];
};

const getReviews = async (productId) => {
  const res = await db.query(
    `SELECT r.*, u.name as user_name 
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.product_id = $1
     ORDER BY r.created_at DESC`,
    [productId]
  );
  return res.rows;
};

const updateProductRating = async (productId) => {
  const res = await db.query(
    `WITH stats AS (
       SELECT 
         COUNT(*) as total_reviews,
         COALESCE(AVG(rating), 0) as average_rating
       FROM reviews 
       WHERE product_id = $1
     )
     UPDATE products SET 
       total_reviews = stats.total_reviews,
       average_rating = ROUND(stats.average_rating, 2)
     FROM stats
     WHERE id = $1
     RETURNING average_rating, total_reviews`,
    [productId]
  );
  return res.rows[0];
};

module.exports = { 
  findAll, findById, create, updateById, softDelete, decrementStock,
  addReview, getReviews, updateProductRating 
};
