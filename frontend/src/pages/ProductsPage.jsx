import React, { useEffect, useState, useCallback } from 'react';
import Papa from 'papaparse';
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct } from '../services/api';
import { Plus, Pencil, Trash2, Package, ChevronLeft, ChevronRight, Search, Image, Upload, Download } from 'lucide-react';

const EMPTY_FORM = { name: '', description: '', price: '', stock: '', sku: '', categoryId: '', image_url: '' };

export default function ProductsPage() {
  const [products, setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta]           = useState({});
  const [page, setPage]           = useState(1);
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);
  const [toast, setToast]         = useState(null);
  const [importFile, setImportFile] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      const res = await getProducts(params);
      setProducts(res.data.data || []);
      setMeta(res.data.meta || {});
    } catch { showToast('Failed to load products', 'error'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => {
    getCategories().then(r => setCategories(r.data.data || []));
  }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setShowModal(true); };
  const openEdit   = (p) => {
    setEditing(p);
    setForm({
      name: p.name, description: p.description || '',
      price: p.price, stock: p.stock, sku: p.sku || '',
      categoryId: p.category_id || '', image_url: p.image_url || ''
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description || undefined,
      price: parseFloat(form.price),
      stock: parseInt(form.stock, 10),
      sku: form.sku || undefined,
      categoryId: form.categoryId || undefined,
      image_url: form.image_url || undefined,
    };
    try {
      if (editing) {
        await updateProduct(editing.id, payload);
        showToast('Product updated!');
      } else {
        await createProduct(payload);
        showToast('Product created!');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving product', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(id);
      showToast('Product deleted');
      fetchProducts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Cannot delete product', 'error');
    }
  };

  const handleBulkImport = (e) => {
    const file = e.target.files[0];
    if (file) setImportFile(file);
    e.target.value = null;
  };

  const confirmImport = () => {
    if (!importFile) return;
    setLoading(true);
    Papa.parse(importFile, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        let successCount = 0;
        for (const row of results.data) {
          try {
            const cat = categories.find(c => c.name.toLowerCase() === row.Category?.toLowerCase());
            await createProduct({
              name: row.Name,
              description: row.Description || undefined,
              price: parseFloat(row.Price),
              stock: parseInt(row.Stock, 10),
              sku: row.SKU || undefined,
              categoryId: cat ? cat.id : undefined,
              image_url: row.ImageURL || undefined
            });
            successCount++;
          } catch (err) {
            console.error('Row import error:', err);
          }
        }
        showToast(`Imported ${successCount} products successfully.`);
        setImportFile(null);
        fetchProducts();
      },
      error: () => {
        showToast('Error parsing CSV', 'error');
        setImportFile(null);
        setLoading(false);
      }
    });
  };

  const handleExport = () => {
    if (!products.length) return showToast('No products to export', 'error');
    
    // Format data exactly how the import expects it
    const exportData = products.map(p => ({
      Name: p.name,
      Description: p.description || '',
      Price: p.price,
      Stock: p.stock,
      SKU: p.sku || '',
      Category: getCategoryName(p.category_id),
      ImageURL: p.image_url || ''
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'products_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Convert to base64 so we can save it as an image_url since there's no backend image server yet
    if (file.size > 2 * 1024 * 1024) {
      return showToast('Image must be less than 2MB', 'error');
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setForm({ ...form, image_url: event.target.result });
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const getCategoryName = (id) => categories.find(c => c.id === id)?.name || '—';

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {toast && <div className={toast.type === 'success' ? 'success-toast' : 'error-toast'}>{toast.msg}</div>}

      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>{meta.total ?? products.length} products in your catalog</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              id="product-search"
              className="input"
              style={{ paddingLeft: 34, width: 200 }}
              placeholder="Search products…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          
          <button className="btn btn-ghost" onClick={handleExport} title="Download current catalog">
            <Download size={16} /> Export CSV
          </button>

          <label className="btn btn-ghost" style={{ cursor: 'pointer' }} title="Import from CSV: Headers must be Name, Price, Stock, Category, ImageURL, SKU, Description">
            <Upload size={16} /> Import CSV
            <input type="file" accept=".csv" style={{ display: 'none' }} onChange={handleBulkImport} />
          </label>
          
          <button id="add-product-btn" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-screen" style={{ height: 200 }}><div className="spinner" /></div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <Package size={40} />
            <p>No products {search ? `matching "${search}"` : 'yet'}. Add your first one!</p>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 60 }}>Image</th>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id}>
                      <td>
                        {p.image_url ? 
                          <img src={p.image_url} alt="" style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} /> :
                          <div style={{ width: 44, height: 44, borderRadius: 8, background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Image size={20} color="var(--text-muted)" />
                          </div>
                        }
                      </td>
                      <td>
                        <div>
                          <p style={{ fontWeight: 600 }}>{p.name}</p>
                          {p.sku && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SKU: {p.sku}</p>}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, fontSize: '0.95rem' }}>₹{parseFloat(p.price).toFixed(2)}</td>
                      <td>
                        <span style={{ color: p.stock <= 5 ? 'var(--danger)' : p.stock <= 20 ? 'var(--warning)' : 'var(--success)', fontWeight: 600 }}>
                          {p.stock}
                        </span>
                        {p.stock <= 5 && <span style={{ fontSize: '0.73rem', color: 'var(--danger)', marginLeft: 6 }}>Low!</span>}
                      </td>
                      <td><span className="badge badge-confirmed">{getCategoryName(p.category_id)}</span></td>
                      <td><span className={`badge ${p.is_active ? 'badge-active' : 'badge-inactive'}`}>{p.is_active ? 'Active' : 'Inactive'}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)} title="Edit">
                            <Pencil size={13} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id, p.name)} title="Delete">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {meta.totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Page {page} of {meta.totalPages}</span>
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

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 540 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Edit Product' : 'New Product'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Product Name</label>
                  <input id="product-name-input" className="input" placeholder="e.g. Wireless Headphones" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required autoFocus />
                </div>
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input id="product-price-input" className="input" type="number" step="0.01" min="0" placeholder="2999" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input id="product-stock-input" className="input" type="number" min="0" placeholder="100" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>SKU (optional)</label>
                  <input className="input" placeholder="PROD-001" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select id="product-category-select" className="input" value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}>
                    <option value="">— Select Category —</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Product Image</label>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    {form.image_url ? (
                      <img src={form.image_url} alt="" style={{ width: 66, height: 66, borderRadius: 8, objectFit: 'cover', flexShrink: 0, border: '1px solid var(--border)' }} />
                    ) : (
                      <div style={{ width: 66, height: 66, borderRadius: 8, background: 'var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '1px solid var(--border)' }}>
                        <Image size={24} color="var(--text-muted)" />
                      </div>
                    )}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <input className="input" type="url" placeholder="Paste image URL (https://example.com/image.jpg)" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>OR</span>
                        <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer', padding: '6px 12px' }}>
                          <Upload size={14} style={{ marginRight: 6 }} /> Upload from computer
                          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Description (optional)</label>
                  <textarea id="product-description-input" className="input" rows={3} placeholder="Short product description…" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button id="save-product-btn" type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <span className="spinner" /> : null}
                  {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Confirmation Modal */}
      {importFile && (
        <div className="modal-overlay" onClick={() => setImportFile(null)}>
          <div className="modal" style={{ maxWidth: 460 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Confirm CSV Import</h2>
              <button className="modal-close" onClick={() => setImportFile(null)}>✕</button>
            </div>
            <div style={{ padding: '0 0 24px 0', fontSize: '0.95rem' }}>
              <p>You are about to bulk import products from <strong>{importFile.name}</strong>.</p>
              <br/>
              <p style={{ color: 'var(--text-muted)' }}>
                This process might take a few moments and will add the new products directly to your live database. Are you sure you wish to proceed?
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setImportFile(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={confirmImport}>
                <Upload size={16} /> Yes, Import Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
