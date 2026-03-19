'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, Package, AlertTriangle, ShoppingCart } from 'lucide-react';
import { SkeletonCard, SkeletonTable } from '../components/Skeleton';

const API = 'http://localhost:5000';

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '6px' }}>{label}</div>
          <div style={{ fontSize: '32px', fontWeight: 700, color: 'var(--text)' }}>{value}</div>
        </div>
        <div style={{
          background: `${color}18`,
          border: `1px solid ${color}33`,
          borderRadius: '10px',
          padding: '10px',
          color: color,
        }}>
          <Icon size={20} />
        </div>
      </div>
      {sub && <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [sales, setSales] = useState([]);
  const [momGrowth, setMomGrowth] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/products`).then(r => r.json()),
      fetch(`${API}/inventory`).then(r => r.json()),
      fetch(`${API}/sales`).then(r => r.json()),
    ]).then(([p, i, s]) => {
      setProducts(p);
      setInventory(i);
      setSales(s);

      // Month over month growth calculation
      const monthly = {};
      s.forEach(sale => {
        const month = sale.sale_date?.slice(0, 7);
        if (!monthly[month]) monthly[month] = 0;
        monthly[month] += sale.units_sold;
      });
      const months = Object.keys(monthly).sort();
      const lastMonth = monthly[months[months.length - 1]] || 0;
      const prevMonth = monthly[months[months.length - 2]] || 0;
      const growth = prevMonth
        ? (((lastMonth - prevMonth) / prevMonth) * 100).toFixed(1)
        : 0;
      setMomGrowth(growth);

      setLoading(false);
    });
  }, []);

  const lowStock = inventory.filter(i => i.stock_status === '🔴 Reorder Now').length;
  const totalSales = sales.reduce((acc, s) => acc + s.units_sold, 0);

  const productSales = {};
  sales.forEach(s => {
    const name = s.products?.name || 'Unknown';
    productSales[name] = (productSales[name] || 0) + s.units_sold;
  });
  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (loading) return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <div className="skeleton" style={{ height: '26px', width: '200px', marginBottom: '8px' }} />
        <div className="skeleton" style={{ height: '14px', width: '300px' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '32px' }}>
        <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <SkeletonTable rows={5} />
        <SkeletonTable rows={5} />
      </div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 700 }}>Dashboard</h1>
        <p style={{ color: 'var(--muted)', fontSize: '14px', marginTop: '4px' }}>
          Apple Product Demand Overview
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '32px',
      }}>
        <StatCard
          icon={Package}
          label="Total Products"
          value={products.length}
          color="var(--accent)"
          sub="Across all categories"
        />
        <StatCard
          icon={ShoppingCart}
          label="Total Units Sold"
          value={totalSales.toLocaleString()}
          color="var(--accent2)"
          sub="Last 6 months"
        />
        <StatCard
          icon={AlertTriangle}
          label="Low Stock Alerts"
          value={lowStock}
          color="var(--danger)"
          sub="Need reorder now"
        />
        <StatCard
          icon={TrendingUp}
          label="MoM Growth"
          value={`${momGrowth > 0 ? '↑' : '↓'} ${Math.abs(momGrowth)}%`}
          color={momGrowth > 0 ? 'var(--accent2)' : 'var(--danger)'}
          sub="Feb → Mar 2025"
        />
      </div>

      {/* Top Products + Inventory Status */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '24px',
        }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px' }}>
            🏆 Top Selling Products
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {topProducts.map(([name, units], i) => (
              <div key={name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '13px' }}>{name}</span>
                  <span style={{ fontSize: '13px', color: 'var(--muted)', fontFamily: 'DM Mono' }}>
                    {units} units
                  </span>
                </div>
                <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px' }}>
                  <div style={{
                    height: '100%',
                    width: `${(units / topProducts[0][1]) * 100}%`,
                    background: i === 0 ? 'var(--accent)' : 'var(--surface2)',
                    borderRadius: '2px',
                    border: i !== 0 ? '1px solid var(--border)' : 'none',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '24px',
        }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px' }}>
            📦 Inventory Status
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {inventory.map((item) => (
              <div key={item.product_name} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                background: 'var(--surface2)',
                borderRadius: '8px',
                fontSize: '13px',
              }}>
                <span>{item.product_name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ color: 'var(--muted)', fontFamily: 'DM Mono' }}>
                    {item.current_stock} units
                  </span>
                  <span style={{ fontSize: '12px' }}>{item.stock_status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}