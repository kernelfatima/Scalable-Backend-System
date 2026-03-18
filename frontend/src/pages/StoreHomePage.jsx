import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, getCategories } from '../services/api';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Search, Image as ImageIcon, ChevronRight, Star } from 'lucide-react';
import StarRating from '../components/StarRating';
import './StoreHomePage.css';

export default function StoreHomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortOption, setSortOption] = useState('created_at-desc');
  const [loading, setLoading] = useState(true);
  
  const { addToCart } = useCart();
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [sortBy, sortOrder] = sortOption.split('-');
      const pParams = {
        limit: 50,
        categoryId: activeCategory || undefined,
        search: search || undefined,
        sortBy: sortBy,
        sortOrder: sortOrder,
        minPrice: minPrice !== '' ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice !== '' ? parseFloat(maxPrice) : undefined,
      };
      
      const [pRes, cRes] = await Promise.all([
        getProducts(pParams),
        getCategories()
      ]);
      setProducts(pRes.data.data || []);
      setCategories(cRes.data.data || []);
    } catch {
      showToast('Failed to load store data');
    } finally {
      setLoading(false);
    }
  }, [activeCategory, search, minPrice, maxPrice, sortOption]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddToCart = (e, product) => {
    e.preventDefault(); // Prevent navigating to product detail
    addToCart(product);
    showToast(`Added ${product.name} to cart`);
  };

  return (
    <div className="storefront-page">
      {toast && <div className="success-toast" style={{ bottom: 20, top: 'auto', left: '50%', transform: 'translateX(-50%)', width: 'auto' }}>{toast}</div>}

      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-content">
          <h1>Upgrade Your World</h1>
          <p>Discover premium products curated just for you. From high-end electronics to daily essentials.</p>
        </div>
      </section>

      <div className="store-container">
        {/* Sidebar / Filters */}
        <aside className="store-sidebar">
          <div className="search-box" style={{ marginBottom: 24 }}>
            <Search size={16} />
            <input 
              placeholder="Search products..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>

          <div className="filter-group">
            <h3>Sort By</h3>
            <select 
              className="input" 
              value={sortOption} 
              onChange={e => setSortOption(e.target.value)}
              style={{ width: '100%', marginBottom: 24 }}
            >
              <option value="created_at-desc">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>

          <div className="filter-group">
            <h3>Price Range (₹)</h3>
            <div style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'center' }}>
              <input 
                type="number" 
                className="input" 
                placeholder="Min" 
                value={minPrice} 
                onChange={e => setMinPrice(e.target.value)} 
                style={{ width: '100%' }}
              />
              <span style={{ color: 'var(--text-muted)' }}>-</span>
              <input 
                type="number" 
                className="input" 
                placeholder="Max" 
                value={maxPrice} 
                onChange={e => setMaxPrice(e.target.value)} 
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <div className="category-filter">
            <h3>Categories</h3>
            <ul>
              <li 
                className={activeCategory === '' ? 'active' : ''} 
                onClick={() => setActiveCategory('')}
              >
                All Products
                <ChevronRight size={14} className="cat-chevron" />
              </li>
              {categories.map(c => (
                <li 
                  key={c.id} 
                  className={activeCategory === c.id ? 'active' : ''} 
                  onClick={() => setActiveCategory(c.id)}
                >
                  {c.name}
                  <ChevronRight size={14} className="cat-chevron" />
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="store-main">
          {loading ? (
            <div className="loading-state"><div className="spinner" /></div>
          ) : products.length === 0 ? (
            <div className="empty-catalog">
              <h2>No products found</h2>
              <p>Try adjusting your search or category filters.</p>
            </div>
          ) : (
            <div className="product-grid">
              {products.map(p => (
                <Link to={`/product/${p.id}`} key={p.id} className="product-card">
                  <div className="product-image">
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} loading="lazy" />
                    ) : (
                      <ImageIcon size={48} color="var(--text-muted)" />
                    )}
                    {p.stock <= 5 && p.stock > 0 && <span className="stock-badge warning">Only {p.stock} left</span>}
                    {p.stock === 0 && <span className="stock-badge danger">Out of Stock</span>}
                  </div>
                  <div className="product-info">
                    <span className="product-category">{p.category_name}</span>
                    <h3 className="product-title">{p.name}</h3>
                    {p.total_reviews > 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                        <StarRating rating={parseFloat(p.average_rating)} size={12} />
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({p.total_reviews})</span>
                      </div>
                    ) : (
                      <div style={{ height: 16, marginBottom: 12 }} />
                    )}
                    <div className="product-footer">
                      <span className="product-price">₹{parseFloat(p.price).toFixed(2)}</span>
                      <button 
                        className="btn btn-primary btn-sm add-cart-btn" 
                        disabled={p.stock === 0}
                        onClick={(e) => handleAddToCart(e, p)}
                      >
                        <ShoppingCart size={14} /> Add
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
