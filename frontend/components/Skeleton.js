export function SkeletonCard() {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '24px',
      display: 'flex', flexDirection: 'column', gap: '12px',
    }}>
      <div className="skeleton" style={{ height: '13px', width: '40%' }} />
      <div className="skeleton" style={{ height: '32px', width: '30%' }} />
      <div className="skeleton" style={{ height: '12px', width: '60%' }} />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <tr>
      {[...Array(3)].map((_, i) => (
        <td key={i} style={{ padding: '14px 12px' }}>
          <div className="skeleton" style={{ height: '13px', width: i === 0 ? '70%' : '40%' }} />
        </td>
      ))}
    </tr>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '12px', padding: '24px',
    }}>
      <div className="skeleton" style={{ height: '15px', width: '20%', marginBottom: '20px' }} />
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <tbody>
          {[...Array(rows)].map((_, i) => <SkeletonRow key={i} />)}
        </tbody>
      </table>
    </div>
  );
}