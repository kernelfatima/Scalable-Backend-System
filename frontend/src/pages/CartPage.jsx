import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';
import './CartPage.css';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      showToast('Please sign in to checkout');
      setTimeout(() => navigate('/login?redirect=/checkout'), 1500);
    } else {
      navigate('/checkout');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page empty-cart">
        <ShoppingCart size={64} color="var(--text-muted)" />
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/" className="btn btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      {toast && <div className="error-toast" style={{ bottom: 20, top: 'auto', left: '50%', transform: 'translateX(-50%)', width: 'auto' }}>{toast}</div>}

      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <p>You have {cartItems.length} items in your cart</p>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {cartItems.map(item => (
            <div key={item.product.id} className="cart-item">
              <Link to={`/product/${item.product.id}`} className="cart-item-img">
                {item.product.image_url ? (
                  <img src={item.product.image_url} alt={item.product.name} />
                ) : (
                  <div className="img-placeholder" />
                )}
              </Link>
              
              <div className="cart-item-content">
                <div className="cart-item-info">
                  <Link to={`/product/${item.product.id}`} className="cart-item-title">{item.product.name}</Link>
                  <span className="cart-item-price">₹{parseFloat(item.product.price).toFixed(2)}</span>
                </div>
                
                <div className="cart-item-actions">
                  <div className="qty-selector small">
                    <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>-</button>
                    <input 
                      type="number" 
                      value={item.quantity} 
                      readOnly
                    />
                    <button 
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                    >+</button>
                  </div>
                  
                  <span className="cart-item-total">₹{(item.product.price * item.quantity).toFixed(2)}</span>
                  
                  <button className="remove-btn" onClick={() => removeFromCart(item.product.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <Link to="/" className="btn btn-ghost" style={{ alignSelf: 'flex-start', marginTop: 20 }}>
            <ArrowLeft size={16} /> Continue Shopping
          </Link>
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>
          
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{cartTotal.toFixed(2)}</span>
          </div>
          
          <div className="summary-row">
            <span>Shipping</span>
            <span>{cartTotal > 10000 ? 'Free' : '₹150.00'}</span>
          </div>
          
          <div className="summary-divider" />
          
          <div className="summary-row total">
            <span>Total</span>
            <span>₹{(cartTotal + (cartTotal > 10000 ? 0 : 150)).toFixed(2)}</span>
          </div>
          
          <button className="btn btn-primary checkout-btn" onClick={handleCheckout}>
            Proceed to Checkout <ArrowRight size={18} />
          </button>
          
          {!isAuthenticated && (
            <p className="auth-notice">You will be asked to sign in before completing your purchase.</p>
          )}
        </div>
      </div>
    </div>
  );
}
