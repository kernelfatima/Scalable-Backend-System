import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Auto-attach JWT from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — clear session and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────
export const login    = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);

// ── Categories ───────────────────────────────────────────
export const getCategories  = ()       => api.get('/categories');
export const createCategory = (data)   => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id)     => api.delete(`/categories/${id}`);

// ── Products ─────────────────────────────────────────────
export const getProducts  = (params) => api.get('/products', { params });
export const getProduct   = (id)     => api.get(`/products/${id}`);
export const createProduct= (data)   => api.post('/products', data);
export const updateProduct= (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct= (id)     => api.delete(`/products/${id}`);

export const getReviews = (id) => api.get(`/products/${id}/reviews`);
export const addReview  = (id, data) => api.post(`/products/${id}/reviews`, data);

// ── Orders ───────────────────────────────────────────────
export const getOrders         = (params)         => api.get('/orders', { params });
export const getOrder          = (id)             => api.get(`/orders/${id}`);
export const createOrder       = (data)           => api.post('/orders', data);
export const updateOrderStatus = (id, status)     => api.patch(`/orders/${id}/status`, { status });

// ── Dashboard ──────────────────────────────────────────────
export const getDashboardMetrics = () => api.get('/dashboard/metrics');

// ── Health ───────────────────────────────────────────────
export const healthCheck = () => api.get('/health');

export default api;
