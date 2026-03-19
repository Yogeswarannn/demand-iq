'use client';
import { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';

const API = 'http://localhost:5000';

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reordering, setReordering] = useState({});
  const [toast, setToast] = useState(null);

  const load = () => {
    fetch(`${API}/inventory`)
      .then(r => r.json())
      .then(data => { setInventory(data); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleReorder = async (productName) => {
    setReordering(prev => ({ ...prev, [productName]: true }));

    const res = await fetch(`${API}/inventory/reorder/${encodeURIComponent(productName)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: 100 }),
    });

    const data = await res.json();
    setToast(`✅ ${productName} restocked! New stock: ${data.new_stock} units`);
    setTimeout(() => setToast(null), 3000);
    setReordering(prev => ({ ...prev, [productName]: false }));
    load();
  };

  if (loading) return (
    <div style={{ color: 'var(--muted)', fontSize: '14px', paddingTop: '40px' }}>
      Loading inventory...
    </div>
  );

  const sufficient = inventory.filter(i => i.stock_status === '🟢 Sufficient').length;
  const low = inventory.filter(i => i.stock_status === '🟡 Running Low').length;
  const critical = inventory.filter(i => i.stock_status === '🔴 Reorder Now').length;

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: '24px', right: '24px',
          background: '#30D15818', border: '1px solid #30D15833',
          color: '#30D158', padding: '12px 18px', borderRadius: '10px',
          fontSize: '13px', zIndex: 999,
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
          animation: 'popIn 0.2s ease',
        }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 700 }}>Inventory</h1>
        <p style={{ color: 'var(--muted)', fontSize: '14px', marginTop: '4px' }}>
          Stock levels and reorder management
        </p>
      </div>

      {/* Summary Cards */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px', marginBottom: '28px',
      }}>
        {[
          { label: 'Sufficient Stock', value: sufficient, color: '#30D158' },
          { label: 'Running Low', value: low, color: '#FF9F0A' },
          { label: 'Reorder Now', value: critical, color: '#FF453A' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            background: 'var(--surface)', border: `1px solid ${color}33`,
            borderRadius: '12px', padding: '20px 24px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div>
              <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '6px' }}>{label}</div>
              <div style={{ fontSize: '28px', fontWeight: 700, color }}>{value}</div>
            </div>
            <div style={{
              width: '44px', height: '44px', borderRadius: '50%',
              background: `${color}18`, border: `1px solid ${color}33`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px',
            }}>
              {label === 'Sufficient Stock' ? '🟢' : label === 'Running Low' ? '🟡' : '🔴'}
            </div>
          </div>
        ))}
      </div>

      {/* Inventory Table */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '12px', padding: '24px',
      }}>
        <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px' }}>
          📦 All Products
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Product', 'Current Stock', 'Reorder Level', 'Stock Bar', 'Status', 'Action'].map(h => (
                <th key={h} style={{
                  padding: '10px 12px', textAlign: 'left',
                  color: 'var(--muted)', fontWeight: 500,
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => {
              const pct = Math.min((item.current_stock / (item.reorder_level * 3)) * 100, 100);
              const color = item.stock_status === '🟢 Sufficient' ? '#30D158'
                : item.stock_status === '🟡 Running Low' ? '#FF9F0A' : '#FF453A';
              const needsReorder = item.stock_status !== '🟢 Sufficient';

              return (
                <tr key={item.product_name} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '14px 12px', fontWeight: 500 }}>{item.product_name}</td>
                  <td style={{ padding: '14px 12px', fontFamily: 'DM Mono' }}>
                    {item.current_stock}
                  </td>
                  <td style={{ padding: '14px 12px', fontFamily: 'DM Mono', color: 'var(--muted)' }}>
                    {item.reorder_level}
                  </td>
                  <td style={{ padding: '14px 12px', width: '160px' }}>
                    <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px' }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: color, borderRadius: '3px',
                        transition: 'width 0.4s ease',
                      }} />
                    </div>
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    <span style={{
                      padding: '4px 10px', borderRadius: '12px', fontSize: '12px',
                      background: `${color}18`, color, border: `1px solid ${color}33`,
                    }}>
                      {item.stock_status.split(' ').slice(1).join(' ')}
                    </span>
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    {needsReorder ? (
                      <button
                        onClick={() => handleReorder(item.product_name)}
                        disabled={reordering[item.product_name]}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '6px',
                          padding: '7px 12px',
                          background: reordering[item.product_name] ? 'var(--surface2)' : '#0A84FF18',
                          border: '1px solid #0A84FF33',
                          borderRadius: '7px', color: '#0A84FF',
                          fontSize: '12px', fontWeight: 600,
                          cursor: reordering[item.product_name] ? 'not-allowed' : 'pointer',
                          transition: 'all 0.15s',
                        }}>
                        <ShoppingBag size={12} />
                        {reordering[item.product_name] ? 'Ordering...' : 'Reorder +100'}
                      </button>
                    ) : (
                      <span style={{ fontSize: '12px', color: 'var(--muted)' }}>—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <style>{`
        @keyframes popIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}