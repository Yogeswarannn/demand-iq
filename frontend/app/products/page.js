'use client';
import { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus, X, Check } from 'lucide-react';

const API = 'http://localhost:5000';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', category_id: '', price: '', unit: 'piece' });
  const [adding, setAdding] = useState(false);

  const load = () => {
    Promise.all([
      fetch(`${API}/products`).then(r => r.json()),
      fetch(`${API}/categories`).then(r => r.json()),
    ]).then(([p, c]) => {
      setProducts(p);
      setCategories(c);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!addForm.name || !addForm.category_id || !addForm.price) return;
    setAdding(true);
    await fetch(`${API}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...addForm, price: parseFloat(addForm.price) }),
    });
    setAddForm({ name: '', category_id: '', price: '', unit: 'piece' });
    setShowAdd(false);
    setAdding(false);
    load();
  };

  const handleEdit = async (id) => {
    await fetch(`${API}/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...editForm, price: parseFloat(editForm.price) }),
    });
    setEditingId(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await fetch(`${API}/products/${id}`, { method: 'DELETE' });
    load();
  };

  const inputStyle = {
    padding: '7px 10px',
    background: 'var(--bg)',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    color: 'var(--text)',
    fontSize: '13px',
    width: '100%',
  };

  if (loading) return (
    <div style={{ color: 'var(--muted)', fontSize: '14px', paddingTop: '40px' }}>
      Loading products...
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700 }}>Products</h1>
          <p style={{ color: 'var(--muted)', fontSize: '14px', marginTop: '4px' }}>
            {products.length} products across {categories.length} categories
          </p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 18px', background: 'var(--accent)',
          border: 'none', borderRadius: '8px',
          color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
        }}>
          <Plus size={15} /> Add Product
        </button>
      </div>

      {/* Add Form */}
      {showAdd && (
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--accent)33',
          borderRadius: '12px', padding: '24px', marginBottom: '24px',
        }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>➕ New Product</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Name</label>
              <input style={inputStyle} placeholder="e.g. iPhone 16"
                value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Category</label>
              <select style={inputStyle} value={addForm.category_id}
                onChange={e => setAddForm({ ...addForm, category_id: e.target.value })}>
                <option value="">Select...</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Price (₹)</label>
              <input style={inputStyle} type="number" placeholder="e.g. 89999"
                value={addForm.price} onChange={e => setAddForm({ ...addForm, price: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: '12px', color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Unit</label>
              <input style={inputStyle} placeholder="piece"
                value={addForm.unit} onChange={e => setAddForm({ ...addForm, unit: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={handleAdd} disabled={adding} style={{
              padding: '9px 20px', background: 'var(--accent2)',
              border: 'none', borderRadius: '7px', color: '#fff',
              fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            }}>
              {adding ? 'Adding...' : '✓ Save Product'}
            </button>
            <button onClick={() => setShowAdd(false)} style={{
              padding: '9px 16px', background: 'var(--surface2)',
              border: '1px solid var(--border)', borderRadius: '7px',
              color: 'var(--muted)', fontSize: '13px', cursor: 'pointer',
            }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '12px', padding: '24px',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Product', 'Category', 'Price', 'Unit', 'Actions'].map(h => (
                <th key={h} style={{
                  padding: '10px 12px', textAlign: 'left',
                  color: 'var(--muted)', fontWeight: 500,
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                {editingId === p.id ? (
                  <>
                    <td style={{ padding: '10px 12px' }}>
                      <input style={inputStyle} value={editForm.name}
                        onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <select style={inputStyle} value={editForm.category_id}
                        onChange={e => setEditForm({ ...editForm, category_id: e.target.value })}>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <input style={inputStyle} type="number" value={editForm.price}
                        onChange={e => setEditForm({ ...editForm, price: e.target.value })} />
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <input style={inputStyle} value={editForm.unit}
                        onChange={e => setEditForm({ ...editForm, unit: e.target.value })} />
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => handleEdit(p.id)} style={{
                          padding: '6px 10px', background: '#30D15818',
                          border: '1px solid #30D15833', borderRadius: '6px',
                          color: '#30D158', cursor: 'pointer',
                        }}><Check size={13} /></button>
                        <button onClick={() => setEditingId(null)} style={{
                          padding: '6px 10px', background: 'var(--surface2)',
                          border: '1px solid var(--border)', borderRadius: '6px',
                          color: 'var(--muted)', cursor: 'pointer',
                        }}><X size={13} /></button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={{ padding: '14px 12px', fontWeight: 500 }}>{p.name}</td>
                    <td style={{ padding: '14px 12px', color: 'var(--muted)' }}>
                      {p.categories?.name || '—'}
                    </td>
                    <td style={{ padding: '14px 12px', fontFamily: 'DM Mono', color: 'var(--accent2)' }}>
                      ₹{Number(p.price).toLocaleString()}
                    </td>
                    <td style={{ padding: '14px 12px', color: 'var(--muted)' }}>{p.unit}</td>
                    <td style={{ padding: '14px 12px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => {
                          setEditingId(p.id);
                          setEditForm({ name: p.name, category_id: p.category_id, price: p.price, unit: p.unit });
                        }} style={{
                          padding: '6px 10px', background: '#0A84FF18',
                          border: '1px solid #0A84FF33', borderRadius: '6px',
                          color: '#0A84FF', cursor: 'pointer',
                        }}><Pencil size={13} /></button>
                        <button onClick={() => handleDelete(p.id)} style={{
                          padding: '6px 10px', background: '#FF453A18',
                          border: '1px solid #FF453A33', borderRadius: '6px',
                          color: '#FF453A', cursor: 'pointer',
                        }}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}