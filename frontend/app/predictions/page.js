'use client';
import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const API = 'http://localhost:5000';

const COLORS = [
  '#0A84FF', '#30D158', '#FF9F0A', '#FF453A',
  '#BF5AF2', '#FF2D55', '#5AC8FA', '#FFD60A',
  '#32ADE6', '#FF6961'
];

export default function Predictions() {
  const [data, setData] = useState([]);
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/predictions`)
      .then(r => r.json())
      .then(raw => {
        // Get unique product names
        const names = [...new Set(raw.map(r => r.product_name))];
        setProducts(names);
        setSelected(names[0]);

        // Group by product
        const grouped = {};
        raw.forEach(row => {
          if (!grouped[row.product_name]) grouped[row.product_name] = [];
          grouped[row.product_name].push({
            month: new Date(row.sale_date).toLocaleString('default', { month: 'short', year: '2-digit' }),
            actual: row.units_sold,
            predicted: Number(row.predicted_demand),
          });
        });
        setData(grouped);
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div style={{ color: 'var(--muted)', fontSize: '14px', paddingTop: '40px' }}>
      Loading predictions...
    </div>
  );

  const chartData = data[selected] || [];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 700 }}>Demand Predictions</h1>
        <p style={{ color: 'var(--muted)', fontSize: '14px', marginTop: '4px' }}>
          3-month moving average vs actual sales
        </p>
      </div>

      {/* Product Selector */}
      <div style={{ marginBottom: '24px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {products.map((p, i) => (
          <button key={p} onClick={() => setSelected(p)} style={{
            padding: '8px 14px',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: 500,
            cursor: 'pointer',
            border: selected === p ? `1px solid ${COLORS[i % COLORS.length]}` : '1px solid var(--border)',
            background: selected === p ? `${COLORS[i % COLORS.length]}18` : 'var(--surface)',
            color: selected === p ? COLORS[i % COLORS.length] : 'var(--muted)',
            transition: 'all 0.15s ease',
          }}>
            {p}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '28px',
        marginBottom: '24px',
      }}>
        <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '24px' }}>
          {selected} — Actual vs Predicted Demand
        </h2>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
            <XAxis dataKey="month" tick={{ fill: '#6e6e73', fontSize: 12 }} />
            <YAxis tick={{ fill: '#6e6e73', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                background: '#1a1a1a',
                border: '1px solid #2a2a2a',
                borderRadius: '8px',
                color: '#f5f5f7',
                fontSize: '13px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '13px', color: '#6e6e73' }} />
            <Line
              type="monotone"
              dataKey="actual"
              stroke="#0A84FF"
              strokeWidth={2}
              dot={{ fill: '#0A84FF', r: 4 }}
              name="Actual Sales"
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#30D158"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: '#30D158', r: 4 }}
              name="Predicted Demand"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Data Table */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '24px',
      }}>
        <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>
          Raw Data — {selected}
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {['Month', 'Actual Sales', 'Predicted Demand', 'Accuracy'].map(h => (
                <th key={h} style={{
                  padding: '10px 12px', textAlign: 'left',
                  color: 'var(--muted)', fontWeight: 500,
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chartData.map((row, i) => {
              const accuracy = row.predicted
                ? (100 - Math.abs((row.actual - row.predicted) / row.actual * 100)).toFixed(1)
                : '-';
              return (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px', fontFamily: 'DM Mono' }}>{row.month}</td>
                  <td style={{ padding: '12px', fontFamily: 'DM Mono' }}>{row.actual}</td>
                  <td style={{ padding: '12px', fontFamily: 'DM Mono', color: 'var(--accent2)' }}>
                    {row.predicted}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      background: Number(accuracy) > 80 ? '#30D15818' : '#FF9F0A18',
                      color: Number(accuracy) > 80 ? '#30D158' : '#FF9F0A',
                      border: `1px solid ${Number(accuracy) > 80 ? '#30D15833' : '#FF9F0A33'}`,
                    }}>
                      {accuracy}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}