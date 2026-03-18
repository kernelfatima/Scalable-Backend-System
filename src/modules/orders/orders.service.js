'use strict';
const db = require('../../config/database');
const ordersRepo = require('./orders.repository');
const productsRepo = require('../products/products.repository');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../../utils/errors');

// Valid order status transitions
const STATUS_MACHINE = {
  pending:   ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped:   ['delivered'],
  delivered: [],
  cancelled: [],
};

const createOrder = async ({ userId, notes, items }) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    let totalAmount = 0;
    const enrichedItems = [];

    // Validate stock & price for all items first
    for (const item of items) {
      const product = await productsRepo.findById(item.productId);
      if (!product) throw new NotFoundError(`Product ${item.productId} not found`);
      if (!product.is_active) throw new BadRequestError(`Product "${product.name}" is not available`);
      if (product.stock < item.quantity) {
        throw new BadRequestError(
          `Insufficient stock for "${product.name}". Available: ${product.stock}, Requested: ${item.quantity}`,
        );
      }
      enrichedItems.push({ ...item, unitPrice: parseFloat(product.price), product });
      totalAmount += parseFloat(product.price) * item.quantity;
    }

    // Create order header
    const order = await ordersRepo.createOrder(client, { userId, notes, totalAmount });

    // Create items and decrement stock atomically
    for (const item of enrichedItems) {
      await ordersRepo.createOrderItem(client, {
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      });

      const updated = await productsRepo.decrementStock(client, item.productId, item.quantity);
      if (!updated) {
        throw new BadRequestError(
          `Stock conflict for "${item.product.name}" — please try again`,
        );
      }
    }

    await client.query('COMMIT');

    // Return full order with items
    return ordersRepo.findById(order.id, userId, 'customer');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getOrder = async (id, userId, role) => {
  const order = await ordersRepo.findById(id, userId, role);
  if (!order) throw new NotFoundError('Order not found');
  return order;
};

const getOrders = async ({ userId, role, status, limit, offset }) => {
  return ordersRepo.findAll({ userId, role, status, limit, offset });
};

const updateStatus = async (orderId, newStatus) => {
  const order = await ordersRepo.findById(orderId, null, 'admin');
  if (!order) throw new NotFoundError('Order not found');

  const allowed = STATUS_MACHINE[order.status];
  if (!allowed.includes(newStatus)) {
    throw new BadRequestError(
      `Cannot transition order from '${order.status}' to '${newStatus}'. Allowed: [${allowed.join(', ') || 'none'}]`,
    );
  }

  return ordersRepo.updateStatus(orderId, newStatus);
};

module.exports = { createOrder, getOrder, getOrders, updateStatus };
