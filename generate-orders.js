const db = require('./src/config/database');
const ordersService = require('./src/modules/orders/orders.service');

(async () => {
  try {
    console.log('Fetching active products...');
    const productsRes = await db.query('SELECT id, price FROM products WHERE is_active = true LIMIT 5');
    const products = productsRes.rows;

    if (products.length === 0) {
      console.log('No products found to order.');
      process.exit(0);
    }

    // Fetch the admin user to use as the customer
    const userRes = await db.query('SELECT id FROM users WHERE email = $1', ['admin@example.com']);
    const userId = userRes.rows[0].id;

    console.log(`Creating test orders for user: ${userId}`);

    // Order 1: 1 item
    await ordersService.createOrder({ userId, items: [
      { productId: products[0].id, quantity: 1 }
    ]});
    console.log('Created Order 1');

    // Order 2: 2 items
    if (products.length > 1) {
      await ordersService.createOrder({ userId, items: [
        { productId: products[0].id, quantity: 2 },
        { productId: products[1].id, quantity: 1 }
      ]});
      console.log('Created Order 2');
    }

    // Order 3: 3 items
    if (products.length > 2) {
      await ordersService.createOrder({ userId, items: [
        { productId: products[1].id, quantity: 1 },
        { productId: products[2].id, quantity: 3 },
        { productId: products[Math.min(3, products.length - 1)].id, quantity: 1 }
      ]});
      console.log('Created Order 3');
    }

    console.log('Successfully generated sample orders!');
  } catch (err) {
    console.error('Failed to generate orders:', err);
  } finally {
    process.exit(0);
  }
})();
