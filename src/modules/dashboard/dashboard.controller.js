'use strict';
const service = require('./dashboard.service');
const apiResponse = require('../../utils/apiResponse');

const getMetrics = async (req, res, next) => {
  try {
    const data = await service.getMetrics();
    apiResponse.success(res, data, 'Dashboard metrics retrieved');
  } catch (err) {
    next(err);
  }
};

module.exports = { getMetrics };
