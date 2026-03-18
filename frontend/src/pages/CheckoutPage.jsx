import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/api';
import { CreditCard, CheckCircle, Package } from 'lucide-react';
import './CheckoutPage.css';

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [notes, setNotes] = useState('');

  // Protect route
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
    } else if (cartItems.length === 0 && !success) {
      navigate('/cart');
    }
  }, [isAuthenticated, cartItems.length, success, navigate]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // transform cart to API shape
      const items = cartItems.map(i => ({ productId: i.product.id, quantity: i.quantity }));
      await createOrder({ notes, items });
      
      clearCart();
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="checkout-success">
        <div className="success-icon-box">
          <CheckCircle size={64} className="success-icon" />
        </div>
        <h1>Order Confirmed!</h1>
        <p>Thank you for your purchase, {user?.name}. Your order has been placed and will be processed shortly.</p>
        <p>A confirmation receipt will be sent to <strong>{user?.email}</strong>.</p>
        <br />
        <Link to="/" className="btn btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  // Calculate final total (including mock shipping)
  const shipping = cartTotal > 10000 ? 0 : 150;
  const finalTotal = cartTotal + shipping;

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <h1>Secure Checkout</h1>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handlePlaceOrder}>
          <div className="checkout-section">
            <div className="section-title">
              <Package size={20} /> 1. Shipping Details
            </div>
            <div className="mock-form-group">
              <label>Full Name</label>
              <input type="text" className="input" defaultValue={user?.name || ''} required />
            </div>
            <div className="mock-form-group">
              <label>Address</label>
              <input type="text" className="input" placeholder="123 Example St" required />
            </div>
            <div className="mock-form-group">
              <label>Order Notes (optional)</label>
              <textarea 
                className="input" 
                rows={2} 
                placeholder="Special instructions for delivery"
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="checkout-section">
            <div className="section-title">
              <CreditCard size={20} /> 2. Payment Method
            </div>
            <div className="mock-payment">
              <label className="payment-option">
                <input type="radio" name="payment" defaultChecked />
                <div className="payment-card">
                  <CreditCard size={18} /> Credit / Debit Card (Mock)
                </div>
              </label>
            </div>
            <div className="mock-form-group" style={{ marginTop: 16 }}>
              <label>Card Number</label>
              <input type="text" className="input" defaultValue="4242 4242 4242 4242" readOnly />
            </div>
          </div>

          {error && <div className="checkout-error">{error}</div>}

          <button type="submit" className="btn btn-primary place-order-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : null}
            {loading ? 'Processing...' : `Pay ₹${finalTotal.toFixed(2)}`}
          </button>
        </form>

        <div className="checkout-sidebar">
          <div className="summary-box">
            <h2>Order Summary</h2>
            <div className="summary-items">
              {cartItems.map((item, idx) => (
                <div key={idx} className="summary-item">
                  <div className="summary-item-img">
                    {item.product.image_url ? <img src={item.product.image_url} alt="" /> : <div />}
                    <span className="summary-item-qty">{item.quantity}</span>
                  </div>
                  <div className="summary-item-info">
                    <span className="summary-item-name">{item.product.name}</span>
                    <span className="summary-item-price">₹{(item.product.price * item.quantity).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="summary-divider" />
            
            <div className="summary-totals">
              <div className="s-row">
                <span>Subtotal</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="s-row">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
              </div>
              <div className="s-row s-total">
                <span>Total</span>
                <span>₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
