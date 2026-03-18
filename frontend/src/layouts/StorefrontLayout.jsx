import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShieldCheck, ShoppingCart, User, LogOut, Package, ChevronDown } from 'lucide-react';
import './StorefrontLayout.css';

export default function StorefrontLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="storefront-root">
      <header className="storefront-header">
        <div className="storefront-header-inner">
          <Link to="/" className="storefront-logo">
            <div className="storefront-logo-icon">
              <ShieldCheck size={20} />
            </div>
            <span>NexCart</span>
          </Link>

          <nav className="storefront-nav">
            <Link to="/products">All Products</Link>
            <Link to="/categories">Categories</Link>
          </nav>

          <div className="storefront-actions">
            <Link to="/cart" className="storefront-cart-btn" title="View Cart">
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>

            {isAuthenticated ? (
              <div className="user-menu" style={{ position: 'relative' }}>
                <button className="user-menu-btn" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                  <User size={18} />
                  <span>Hi, {user.name.split(' ')[0]}</span>
                  <ChevronDown size={14} />
                </button>
                {userMenuOpen && (
                  <div className="user-dropdown">
                    <div className="dropdown-header">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                    <Link to={user.role === 'admin' ? '/admin' : '/profile'} className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                      <User size={14} /> {user.role === 'admin' ? 'Admin Dashboard' : 'My Profile'}
                    </Link>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <LogOut size={14} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="storefront-auth">
                <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Create Account</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="storefront-main">
        <Outlet />
      </main>

      <footer className="storefront-footer">
        <div className="storefront-footer-inner">
          <p>© {new Date().getFullYear()} NexCart. All rights reserved.</p>
          <div className="footer-links">
            <Link to="#">Terms of Service</Link>
            <Link to="#">Privacy Policy</Link>
            <Link to="#">Contact Us</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
