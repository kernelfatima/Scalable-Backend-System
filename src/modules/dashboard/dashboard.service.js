'use strict';
const repo = require('./dashboard.repository');

const getMetrics = async () => {
  const [overview, chartData, recentOrders] = await Promise.all([
    repo.getOverviewMetrics(),
    repo.getSalesChartData(),
    repo.getRecentOrders()
  ]);

  return {
    ...overview,
    chartData,
    recentOrders
  };
};

module.exports = { getMetrics };
