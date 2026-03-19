'use client';
import { useEffect, useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';

const API = 'http://localhost:5000';

export default function Insights() {
  const [sales, setSales] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/sales`).then(r => r.json()),
      fetch(`${API}/predictions`).then(r => r.json()),
      fetch(`${API}/inventory`).then(r => r.json()),
    ]).then(([s, p, i]) => {
      setSales(s);
      setPredictions(p);
      setInventory(i);
      setLoading(false);
    });
  }, []);

  const generateInsight = async () => {
    setGenerating(true);
    setInsight('');

    const monthlySales = {};
    sales.forEach(s => {
      const month = s.sale_date?.slice(0, 7);
      const name = s.products?.name || 'Unknown';
      if (!monthlySales[name]) monthlySales[name] = {};
      if (!monthlySales[name][month]) monthlySales[name][month] = 0;
      monthlySales[name][month] += s.units_sold;
    });

    const prompt = `You are a retail demand analyst. Analyze this Apple product sales data and give sharp, specific insights.

MONTHLY SALES DATA:
${JSON.stringify(monthlySales, null, 2)}

INVENTORY STATUS:
${JSON.stringify(inventory, null, 2)}

DEMAND PREDICTIONS:
${JSON.stringify(predictions.slice(0, 20), null, 2)}

Give a structured analysis covering:
1. Top performing products and why
2. Seasonal patterns you notice
3. Stock risks based on predictions vs current inventory
4. 3 specific actionable recommendations for next month

Be concise, data-driven, and specific. Use actual numbers from the data.`;

    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: prompt }],
        system: 'You are a sharp retail demand analyst. Be concise and data-driven.',
      }),
    });

    const data = await res.json();
    setInsight(data.text);
    setGenerating(false);
  };

  if (loading) return (
    <div style={{ color: 'var(--muted)', fontSize: '14px', paddingTop: '40px' }}>
      Loading data...
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700 }}>Demand Insights</h1>
          <p style={{ color: 'var(--muted)', fontSize: '14px', marginTop: '4px' }}>
            AI-powered analysis of your sales data
          </p>
        </div>
        <button onClick={generateInsight} disabled={generating} style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '11px 20px',
          background: generating ? 'var(--surface2)' : 'linear-gradient(135deg, #0A84FF, #BF5AF2)',
          border: 'none', borderRadius: '8px',
          color: '#fff', fontSize: '13px', fontWeight: 600,
          cursor: generating ? 'not-allowed' : 'pointer',
        }}>
          {generating
            ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> Analysing...</>
            : <><Sparkles size={14} /> Generate Insights</>}
        </button>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px', marginBottom: '28px',
      }}>
        {[
          { label: 'Total Sales Records', value: sales.length },
          { label: 'Products Tracked', value: inventory.length },
          { label: 'Low Stock Items', value: inventory.filter(i => i.stock_status === '🔴 Reorder Now').length },
        ].map(({ label, value }) => (
          <div key={label} style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: '12px', padding: '20px',
          }}>
            <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '8px' }}>{label}</div>
            <div style={{ fontSize: '28px', fontWeight: 700 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Insight Output */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '12px', padding: '28px', minHeight: '300px',
      }}>
        {!insight && !generating && (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', height: '240px', gap: '12px',
          }}>
            <Sparkles size={32} style={{ color: 'var(--muted)' }} />
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>
              Click "Generate Insights" to analyse your data with AI
            </p>
          </div>
        )}
        {generating && (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', height: '240px', gap: '12px',
          }}>
            <div style={{
              width: '36px', height: '36px', border: '3px solid var(--border)',
              borderTop: '3px solid var(--accent)', borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }} />
            <p style={{ color: 'var(--muted)', fontSize: '14px' }}>Analysing your sales data...</p>
          </div>
        )}
        {insight && (
  <div style={{ lineHeight: '1.8', fontSize: '14px' }}>
    {insight.split('\n').map((line, i) => {
      const isHeader = line.startsWith('###');
      const isBullet = line.startsWith('*') && !line.startsWith('**');
      const isNumbered = /^\d\./.test(line);
      const isEmpty = !line.trim();

      const clean = line
        .replace(/###\s?/, '')
        .replace(/\*\*/g, '')
        .replace(/^\*\s?/, '• ');

      if (isEmpty) return <div key={i} style={{ height: '10px' }} />;

      if (isHeader) return (
        <div key={i} style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          margin: '24px 0 12px',
          padding: '10px 14px',
          background: '#0A84FF12',
          borderLeft: '3px solid var(--accent)',
          borderRadius: '0 8px 8px 0',
        }}>
          <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--accent)' }}>
            {clean}
          </span>
        </div>
      );

      if (isNumbered) return (
        <div key={i} style={{
          display: 'flex', gap: '12px', alignItems: 'flex-start',
          margin: '10px 0',
          padding: '12px 16px',
          background: 'var(--surface2)',
          borderRadius: '8px',
          border: '1px solid var(--border)',
        }}>
          <span style={{
            minWidth: '24px', height: '24px', borderRadius: '50%',
            background: 'var(--accent)', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '12px', fontWeight: 700, flexShrink: 0,
          }}>
            {line[0]}
          </span>
          <span style={{ fontSize: '13px', color: 'var(--text)' }}>
            {clean.replace(/^\d\.\s?/, '')}
          </span>
        </div>
      );

      if (isBullet) return (
        <div key={i} style={{
          display: 'flex', gap: '8px',
          margin: '6px 0', paddingLeft: '8px',
          fontSize: '13px', color: 'var(--text)',
        }}>
          <span style={{ color: 'var(--accent2)', flexShrink: 0 }}>•</span>
          <span>{clean.replace('• ', '')}</span>
        </div>
      );

      return (
        <p key={i} style={{
          fontSize: '13px', color: 'var(--muted)',
          margin: '6px 0', paddingLeft: '4px',
        }}>
          {clean}
        </p>
      );
    })}
  </div>
)}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}