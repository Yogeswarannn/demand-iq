'use client';
import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

const API = 'http://localhost:5000';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ product_id: '', units_sold: '', sale_date: '' });
  const [success, setSuccess] = useState(false);
  const [search, setSearch] = useState('');
  const [filterProduct, setFilterProduct] = useState('');
  const [sortDir, setSortDir] = useState('desc');

  const load = () => {
    Promise.all([
      fetch(`${API}/sales`).then(r => r.json()),
      fetch(`${API}/products`).then(r => r.json()),
    ]).then(([s, p]) => {
      setSales(s);
      setProducts(p);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async () => {
    if (!form.product_id || !form.units_sold || !form.sale_date) return;
    setAdding(true);
    await fetch(`${API}/sales`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: form.product_id,
        units_sold: parseInt(form.units_sold),
        sale_date: form.sale_date,
      }),
    });
    setForm({ product_id: '', units_sold: '', sale_date: '' });
    setAdding(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
    load();
  };

  // Filter + search + sort
  const filtered = sales
    .filter(s => {
      const name = s.products?.name?.toLowerCase() || '';
      const matchSearch = name.includes(search.toLowerCase());
      const matchFilter = filterProduct ? s.products?.name === filterProduct : true;
      return matchSearch && matchFilter;
    })
    .sort((a, b) => {
      const da = new Date(a.sale_date);
      const db = new Date(b.sale_date);
      return sortDir === 'desc' ? db - da : da - db;
    });

  const totalUnits = filtered.reduce((acc, s) => acc + s.units_sold, 0);

  const inputStyle = {
    padding: '9px 12px',
    background: 'var(--surface2)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    color: 'var(--text)',
    fontSize: '13px',
  };

  if (loading) return (
    <div style={{ color: 'var(--muted)', fontSize: '14px', paddingTop: '40px' }}>
      Loading sales...
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 700 }}>Sales</h1>
        <p style={{ color: 'var(--muted)', fontSize: '14px', marginTop: '4px' }}>
          {filtered.length} records · {totalUnits.toLocaleString()} total units
        </p>
      </div>

      {/* Add Sale Form */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '12px', padding: '24px', marginBottom: '24px',
      }}>
        <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px' }}>➕ Add New Sale</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Product</label>
            <select value={form.product_id} onChange={e => setForm({ ...form, product_id: e.target.value })} style={{ ...inputStyle, width: '100%' }}>
              <option value="">Select product...</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Units Sold</label>
            <input type="number" placeholder="e.g. 250" value={form.units_sold}
              onChange={e => setForm({ ...form, units_sold: e.target.value })}
              style={{ ...inputStyle, width: '100%' }} />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--muted)', display: 'block', marginBottom: '6px' }}>Sale Date</label>
            <input type="date" value={form.sale_date}
              onChange={e => setForm({ ...form, sale_date: e.target.value })}
              style={{ ...inputStyle, width: '100%' }} />
          </div>
          <button onClick={handleSubmit} disabled={adding} style={{
            padding: '10px 20px',
            background: success ? '#30D158' : 'var(--accent)',
            border: 'none', borderRadius: '8px',
            color: '#fff', fontSize: '13px', fontWeight: 600,
            cursor: 'pointer', transition: 'background 0.2s',
            whiteSpace: 'nowrap',
          }}>
            {adding ? 'Adding...' : success ? '✓ Added!' : 'Add Sale'}
          </button>
        </div>
        {success && (
          <div style={{
            marginTop: '12px', fontSize: '12px', color: '#30D158',
            background: '#30D15818', padding: '8px 12px', borderRadius: '6px',
            border: '1px solid #30D15833',
          }}>
            ✅ Sale added! Inventory automatically updated via trigger.
          </div>
        )}
      </div>

      {/* Search + Filter + Sort */}
      <div style={{
        display: 'flex', gap: '12px', marginBottom: '16px', alignItems: 'center',
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={14} style={{
            position: 'absolute', left: '12px', top: '50%',
            transform: 'translateY(-50%)', color: 'var(--muted)',
          }} />
          <input
            placeholder="Search by product name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              ...inputStyle, width: '100%',
              paddingLeft: '34px',
            }}
          />
        </div>

        {/* Filter by product */}
        <select value={filterProduct} onChange={e => setFilterProduct(e.target.value)}
          style={{ ...inputStyle, minWidth: '180px' }}>
          <option value="">All Products</option>
          {products.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
        </select>

        {/* Sort */}
        <button onClick={() => setSortDir(d => d === 'desc' ? 'asc' : 'desc')} style={{
          ...inputStyle,
          cursor: 'pointer', whiteSpace: 'nowrap',
          color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          {sortDir === 'desc' ? '↓ Newest First' : '↑ Oldest First'}
        </button>

        {/* Clear filters */}
        {(search || filterProduct) && (
          <button onClick={() => { setSearch(''); setFilterProduct(''); }} style={{
            ...inputStyle, cursor: 'pointer',
            color: 'var(--danger)', border: '1px solid #FF453A33',
            background: '#FF453A18', whiteSpace: 'nowrap',
          }}>
            ✕ Clear
          </button>
        )}
      </div>

      {/* Sales Table */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '12px', padding: '24px',
      }}>
        <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px' }}>
          🧾 Sales History
          {(search || filterProduct) && (
            <span style={{ fontSize: '12px', color: 'var(--muted)', marginLeft: '10px', fontWeight: 400 }}>
              showing {filtered.length} of {sales.length} records
            </span>
          )}
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Product', 'Units Sold', 'Sale Date'].map(h => (
                <th key={h} style={{
                  padding: '10px 12px', textAlign: 'left',
                  color: 'var(--muted)', fontWeight: 500,
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={3} style={{ padding: '32px', textAlign: 'center', color: 'var(--muted)' }}>
                  No sales found matching your search
                </td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px', fontWeight: 500 }}>{s.products?.name || 'Unknown'}</td>
                  <td style={{ padding: '12px', fontFamily: 'DM Mono', color: 'var(--accent2)' }}>
                    {s.units_sold}
                  </td>
                  <td style={{ padding: '12px', fontFamily: 'DM Mono', color: 'var(--muted)' }}>
                    {new Date(s.sale_date).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}