import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct, getReviews, addReview } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, ArrowLeft, Image as ImageIcon, CheckCircle, Shield, Truck, MessageSquare } from 'lucide-react';
import StarRating from '../components/StarRating';
import './ProductDetailsPage.css';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    (async () => {
      try {
        const [prodRes, revRes] = await Promise.all([getProduct(id), getReviews(id)]);
        setProduct(prodRes.data.data);
        setReviews(revRes.data.data || []);
      } catch (err) {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (reviewRating === 0) return showToast('Please select a star rating.');
    setSubmittingReview(true);
    try {
      await addReview(id, { rating: reviewRating, comment: reviewComment });
      showToast('Review submitted successfully!');
      setReviewRating(0);
      setReviewComment('');
      setShowReviewForm(false);
      const revRes = await getReviews(id);
      setReviews(revRes.data.data || []);
      const prodRes = await getProduct(id);
      setProduct(prodRes.data.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAdd = () => {
    if (!product) return;
    addToCart(product, qty);
    showToast(`Added ${qty} to cart`);
  };

  if (loading) return <div className="product-details-page loading-state"><div className="spinner" /></div>;
  
  if (!product) return (
    <div className="product-details-page error-state">
      <h2>Product not found</h2>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 20 }}>Back to Store</Link>
    </div>
  );

  return (
    <div className="product-details-page">
      {toast && <div className="success-toast" style={{ bottom: 20, top: 'auto', left: '50%', transform: 'translateX(-50%)', width: 'auto' }}>{toast}</div>}

      <div className="breadcrumbs">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to Catalog</Link>
      </div>

      <div className="product-details-container">
        <div className="product-image-large">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <div className="img-placeholder"><ImageIcon size={80} color="var(--text-muted)" /></div>
          )}
        </div>

        <div className="product-info-large">
          <div className="pd-header">
            <span className="pd-category">{product.category_name || 'Uncategorized'}</span>
            <h1 className="pd-title">{product.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              {product.total_reviews > 0 ? (
                <>
                  <StarRating rating={parseFloat(product.average_rating)} />
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    {product.average_rating} ({product.total_reviews} reviews)
                  </span>
                </>
              ) : (
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>No reviews yet</span>
              )}
            </div>
            {product.sku && <span className="pd-sku">SKU: {product.sku}</span>}
          </div>

          <div className="pd-price-row">
            <span className="pd-price">₹{parseFloat(product.price).toFixed(2)}</span>
            
            {product.stock > 10 ? (
              <span className="pd-stock in-stock"><CheckCircle size={14} /> In Stock</span>
            ) : product.stock > 0 ? (
              <span className="pd-stock low-stock">Only {product.stock} left</span>
            ) : (
              <span className="pd-stock out-stock">Out of Stock</span>
            )}
          </div>

          <p className="pd-desc">
            {product.description || 'This item does not have a description yet. Enjoy premium quality and guaranteed satisfaction with all our products.'}
          </p>

          <div className="pd-actions">
            <div className="qty-selector">
              <button 
                onClick={() => setQty(q => Math.max(1, q - 1))} 
                disabled={qty <= 1 || product.stock === 0}
              >-</button>
              <input 
                type="number" 
                value={qty} 
                onChange={(e) => setQty(Math.min(product.stock, Math.max(1, parseInt(e.target.value) || 1)))}
                disabled={product.stock === 0}
                max={product.stock}
                min="1"
              />
              <button 
                onClick={() => setQty(q => Math.min(product.stock, q + 1))} 
                disabled={qty >= product.stock || product.stock === 0}
              >+</button>
            </div>

            <button 
              className="btn btn-primary add-btn-large" 
              onClick={handleAdd}
              disabled={product.stock === 0}
            >
              <ShoppingCart size={18} /> {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          <div className="pd-features">
            <div className="feature"><Truck size={20} /> <span>Free Shipping on orders over ₹10,000</span></div>
            <div className="feature"><Shield size={20} /> <span>1 Year Warranty Included</span></div>
          </div>
        </div>
      </div>

      <div className="pd-reviews-section">
        <div className="pd-reviews-header">
          <h2><MessageSquare size={24} /> Customer Reviews</h2>
          {isAuthenticated ? (
            <button className="btn btn-outline" onClick={() => setShowReviewForm(!showReviewForm)}>
              Write a Review
            </button>
          ) : (
            <Link to="/login" className="btn btn-ghost btn-sm">Log in to review</Link>
          )}
        </div>

        {showReviewForm && (
          <form className="review-form-card" onSubmit={handleReviewSubmit}>
            <h3 style={{ marginBottom: 12 }}>Rate this product</h3>
            <StarRating rating={reviewRating} size={28} interactive onChange={setReviewRating} />
            <textarea 
              rows={4} 
              placeholder="Tell us what you thought about this product..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowReviewForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                {submittingReview ? <span className="spinner" /> : 'Submit Review'}
              </button>
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="empty-state" style={{ minHeight: 150 }}>
            <p>No one has reviewed this product yet. Be the first!</p>
          </div>
        ) : (
          <div className="reviews-list">
            {reviews.map(r => (
              <div key={r.id} className="review-item">
                <div className="review-header">
                  <div className="review-author">
                    <div className="review-avatar">{r.user_name.charAt(0).toUpperCase()}</div>
                    {r.user_name}
                  </div>
                  <span className="review-date">{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
                <StarRating rating={r.rating} size={14} />
                {r.comment && <p className="review-comment" style={{ marginTop: 12 }}>{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
