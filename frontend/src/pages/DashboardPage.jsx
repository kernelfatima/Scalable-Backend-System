import React, { useEffect, useState } from 'react';
import { getDashboardMetrics } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, Package, ShoppingCart, Users, Activity } from 'lucide-react';
import './DashboardPage.css';

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await getDashboardMetrics();
        setMetrics(res.data.data);
      } catch (err) {
        console.error('Failed to load dashboard metrics', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return <div className="loading-screen" style={{ height: '70vh' }}><div className="spinner" /></div>;
  }

  if (!metrics) {
    return <div className="error-state">Failed to load analytics dashboard. Make sure backend is running.</div>;
  }

  const kpis = [
    { label: 'Total Revenue', value: `₹${metrics.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'var(--success)' },
    { label: 'Total Orders', value: metrics.totalOrders, icon: ShoppingCart, color: 'var(--primary)' },
    { label: 'Total Products', value: metrics.totalProducts, icon: Package, color: 'var(--warning)' },
    { label: 'Registered Customers', value: metrics.totalCustomers, icon: Users, color: 'var(--accent)' }
  ];

  return (
    <div className="dashboard-page" style={{ animation: 'fadeIn 0.3s ease' }}>
      <div className="page-header">
        <div>
          <h1>Overview</h1>
          <p>Here's what's happening with your store today.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="kpi-card card">
              <div className="kpi-icon-box" style={{ background: `color-mix(in srgb, ${kpi.color} 15%, transparent)` }}>
                <Icon size={20} color={kpi.color} />
              </div>
              <div className="kpi-info">
                <span className="kpi-label">{kpi.label}</span>
                <span className="kpi-value">{kpi.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div className="dashboard-grid">
        {/* Sales Chart */}
        <div className="card chart-card">
          <div className="card-header">
            <h2><Activity size={18} /> Sales Overview (Last 7 Days)</h2>
          </div>
          <div className="chart-wrapper">
            {metrics.chartData && metrics.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={metrics.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
                    itemStyle={{ color: 'var(--primary)' }}
                  />
                  <Line type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--bg-card)', strokeWidth: 2 }} activeDot={{ r: 6, fill: 'var(--primary)' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart">No sales data for the last 7 days</div>
            )}
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="card recent-orders-card">
          <div className="card-header">
            <h2><ShoppingCart size={18} /> Recent Orders</h2>
          </div>
          <div className="recent-orders-list">
            {metrics.recentOrders && metrics.recentOrders.length > 0 ? (
              metrics.recentOrders.map(order => (
                <div key={order.id} className="recent-order-item">
                  <div className="ro-avatar">
                    {order.customer_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="ro-info">
                    <span className="ro-name">{order.customer_name}</span>
                    <span className="ro-time">{new Date(order.created_at).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="ro-meta">
                    <span className="ro-amount">₹{parseFloat(order.total_amount).toLocaleString()}</span>
                    <span className={`badge badge-${order.status}`} style={{ transform: 'scale(0.85)', transformOrigin: 'right center' }}>{order.status}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-chart">No recent orders found</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
