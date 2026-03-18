'use strict';
require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function seed() {
  console.log('🌱 Seeding database...');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Admin user
    const adminHash = await bcrypt.hash('Admin@1234', 12);
    await client.query(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES ('Admin User', 'admin@example.com', $1, 'admin')
      ON CONFLICT (email) DO NOTHING
    `, [adminHash]);

    // Customer user
    const customerHash = await bcrypt.hash('Customer@1234', 12);
    await client.query(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES ('Jane Customer', 'jane@example.com', $1, 'customer')
      ON CONFLICT (email) DO NOTHING
    `, [customerHash]);

    // Categories
    const categories = [
      { name: 'Electronics',   slug: 'electronics' },
      { name: 'Clothing',      slug: 'clothing' },
      { name: 'Books',         slug: 'books' },
      { name: 'Home & Garden', slug: 'home-garden' },
    ];
    for (const cat of categories) {
      await client.query(`
        INSERT INTO categories (name, slug)
        VALUES ($1, $2)
        ON CONFLICT (slug) DO NOTHING
      `, [cat.name, cat.slug]);
    }

    // Get category ids
    const catRes = await client.query('SELECT id, slug FROM categories');
    const catMap = Object.fromEntries(catRes.rows.map((r) => [r.slug, r.id]));

    // Products
    const products = [
      { name: 'Wireless Noise-Cancelling Headphones', sku: 'ELEC-001', price: 299.99, stock: 50, category: 'electronics', description: 'Premium over-ear headphones with 30hr battery.' },
      { name: '4K Gaming Monitor 27"',               sku: 'ELEC-002', price: 499.99, stock: 20, category: 'electronics', description: '165Hz refresh rate, 1ms response time.' },
      { name: 'Mechanical Keyboard RGB',              sku: 'ELEC-003', price: 149.99, stock: 80, category: 'electronics', description: 'TKL layout with Cherry MX Red switches.' },
      { name: 'Men\'s Slim-Fit Chinos',               sku: 'CLTH-001', price: 59.99,  stock: 120, category: 'clothing', description: 'Stretch cotton blend in 6 colours.' },
      { name: 'Women\'s Lightweight Puffer Jacket',   sku: 'CLTH-002', price: 89.99,  stock: 60,  category: 'clothing', description: 'Packable down jacket, water-resistant.' },
      { name: 'Clean Code by Robert C. Martin',       sku: 'BOOK-001', price: 39.99,  stock: 200, category: 'books',    description: 'Classic software craftsmanship guide.' },
      { name: 'Designing Data-Intensive Applications',sku: 'BOOK-002', price: 49.99,  stock: 150, category: 'books',    description: 'The definitive guide to scalable systems.' },
      { name: 'Ergonomic Office Chair',                sku: 'HOME-001', price: 399.99, stock: 15,  category: 'home-garden', description: 'Lumbar support, adjustable armrests.' },
    ];

    for (const p of products) {
      await client.query(`
        INSERT INTO products (name, sku, price, stock, category_id, description)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (sku) DO NOTHING
      `, [p.name, p.sku, p.price, p.stock, catMap[p.category], p.description]);
    }

    await client.query('COMMIT');
    console.log('✅ Seed complete!');
    console.log('   Admin:    admin@example.com    / Admin@1234');
    console.log('   Customer: jane@example.com     / Customer@1234');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
