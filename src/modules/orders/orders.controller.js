'use strict';
const ordersService = require('./orders.service');
const apiResponse = require('../../utils/apiResponse');
const { getPagination } = require('../../utils/pagination');

const createOrder = async (req, res, next) => {
  try {
    const order = await ordersService.createOrder({ userId: req.user.id, ...req.body });
    apiResponse.created(res, order, 'Order placed successfully');
  } catch (err) { next(err); }
};

const getOrders = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { status } = req.query;
    const { rows, total } = await ordersService.getOrders({
      userId: req.user.id,
      role: req.user.role,
      status,
      limit,
      offset,
    });
    apiResponse.paginated(res, rows, total, page, limit);
  } catch (err) { next(err); }
};

const getOrder = async (req, res, next) => {
  try {
    const order = await ordersService.getOrder(req.params.id, req.user.id, req.user.role);
    apiResponse.success(res, order);
  } catch (err) { next(err); }
};

const updateStatus = async (req, res, next) => {
  try {
    const order = await ordersService.updateStatus(req.params.id, req.body.status);
    apiResponse.success(res, order, 'Order status updated');
  } catch (err) { next(err); }
};

module.exports = { createOrder, getOrders, getOrder, updateStatus };
