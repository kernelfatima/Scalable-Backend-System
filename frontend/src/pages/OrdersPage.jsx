import React, { useEffect, useState, useCallback } from 'react';
import { getOrders, updateOrderStatus } from '../services/api';
import { ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_MACHINE = {
  pending:   ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped:   ['delivered'],
  delivered: [],
  cancelled: [],
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta]   = useState({ total: 0, page: 1, totalPages: 1 });
  const [page, setPage]   = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [updating, setUpdating] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getOrders({ page, limit: 10 });
      setOrders(res.data.data || []);
      setMeta(res.data.meta || {});
    } catch { showToast('Failed to load orders', 'error'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      showToast(`Order updated to "${newStatus}"`);
      fetchOrders();
    } catch (err) {
      showToast(err.response?.data?.message || 'Cannot update status', 'error');
    } finally { setUpdating(null); }
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {toast && <div className={toast.type === 'success' ? 'success-toast' : 'error-toast'}>{toast.msg}</div>}

      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p>{meta.total ?? 0} orders total — manage fulfillment status below</p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-screen" style={{ height: 200 }}><div className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={40} />
            <p>No orders yet. Start selling!</p>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {o.id}
                      </td>
                      <td>
                        <div>
                          <p style={{ fontWeight: 600 }}>{o.customer_name || 'N/A'}</p>
                          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{o.customer_email}</p>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700 }}>₹{parseFloat(o.total_amount).toFixed(2)}</td>
                      <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        {new Date(o.created_at).toLocaleString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit', hour12: true
                        })}
                      </td>
                      <td>
                        {STATUS_MACHINE[o.status]?.length > 0 ? (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {STATUS_MACHINE[o.status].map(s => (
                              <button
                                key={s}
                                className="btn btn-ghost btn-sm"
                                disabled={updating === o.id}
                                onClick={() => handleStatusChange(o.id, s)}
                              >
                                {updating === o.id ? <span className="spinner" /> : `Mark as ${s.charAt(0).toUpperCase() + s.slice(1)}`}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Final state</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Page {page} of {meta.totalPages}
                </span>
                <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft size={14} />
                </button>
                <button className="btn btn-ghost btn-sm" disabled={page >= meta.totalPages} onClick={() => setPage(p => p + 1)}>
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
