import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getOrders } from '../services/api';
import { User, Package, Clock, MapPin } from 'lucide-react';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyOrders = useCallback(async () => {
    try {
      const res = await getOrders({ page: 1, limit: 50 });
      setOrders(res.data.data || []);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyOrders();
  }, [fetchMyOrders]);

  if (!user) return <div className="loading-screen" />;

  return (
    <div className="profile-page">
      <div className="profile-header card">
        <div className="profile-avatar">
          <User size={40} color="var(--primary)" />
        </div>
        <div className="profile-info">
          <h1>{user.name}</h1>
          <p>{user.email}</p>
          <span className="profile-role">Store Member</span>
        </div>
        <button className="btn btn-ghost logout-btn" onClick={logout}>Sign Out</button>
      </div>

      <div className="profile-content">
        <div className="profile-sidebar">
          <div className="card">
            <h2>Account Details</h2>
            <div className="detail-row">
              <User size={16} /> <span>{user.name}</span>
            </div>
            <div className="detail-row">
              <MapPin size={16} /> <span className="text-muted">No address saved</span>
            </div>
            <div className="detail-row">
              <Clock size={16} /> <span>Joined {new Date(user.created_at || Date.now()).toLocaleDateString()}</span>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: 20 }}>Edit Profile</button>
          </div>
        </div>

        <div className="profile-main card">
          <div className="card-header border-bottom">
            <h2><Package size={18} /> My Order History</h2>
          </div>
          <div className="order-history-list">
            {loading ? (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span className="spinner"/></div>
            ) : orders.length === 0 ? (
              <div className="empty-state">
                <Package size={40} />
                <p>You haven't placed any orders yet.</p>
              </div>
            ) : (
              orders.map(o => (
                <div key={o.id} className="history-order-card">
                  <div className="ho-header">
                    <div>
                      <span className="ho-id">Order #{o.id.split('-')[0]}</span>
                      <span className="ho-date">{new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric'})}</span>
                    </div>
                    <span className={`badge badge-${o.status}`}>{o.status}</span>
                  </div>
                  <div className="ho-body">
                    <span className="ho-amount">Total: ₹{parseFloat(o.total_amount).toLocaleString()}</span>
                    <button className="btn btn-ghost btn-sm">View Receipt</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
