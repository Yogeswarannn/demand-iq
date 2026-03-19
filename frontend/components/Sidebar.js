'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { LayoutDashboard, TrendingUp, Package, ShoppingCart, Sparkles, Sun, Moon, LogOut, BrainCircuit } from 'lucide-react';

const links = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/predictions', label: 'Predictions', icon: TrendingUp },
  { href: '/inventory', label: 'Inventory', icon: Package },
  { href: '/sales', label: 'Sales', icon: ShoppingCart },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/insights', label: 'AI Insights', icon: Sparkles },
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState('dark');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('theme') || 'dark';
    setTheme(saved);
    document.documentElement.setAttribute('data-theme', saved);

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('theme', next);
    document.documentElement.setAttribute('data-theme', next);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <aside style={{
      width: '220px', minHeight: '100vh',
      background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      padding: '28px 16px',
      display: 'flex', flexDirection: 'column', gap: '8px',
      position: 'fixed', top: 0, left: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '0 12px 24px', borderBottom: '1px solid var(--border)' }}>
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <BrainCircuit size={22} color="var(--accent)" />
    <span style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text)' }}>DemandIQ</span>
  </div>
  <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '4px', paddingLeft: '30px' }}>
    Prediction System
  </div>
</div>

      {/* Nav */}
      <nav style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {links.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <Link key={href} href={href} style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '10px 12px', borderRadius: '8px',
              fontSize: '14px', fontWeight: active ? 600 : 400,
              color: active ? 'var(--text)' : 'var(--muted)',
              background: active ? 'var(--surface2)' : 'transparent',
              borderLeft: active ? '2px solid var(--accent)' : '2px solid transparent',
              textDecoration: 'none', transition: 'all 0.15s ease',
            }}>
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>

        {/* User */}
        {user && (
          <div style={{
            padding: '10px 12px', background: 'var(--surface2)',
            borderRadius: '8px', border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '2px' }}>Signed in as</div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.email}
            </div>
          </div>
        )}

        {/* Theme Toggle */}
        <button onClick={toggleTheme} style={{
          width: '100%', display: 'flex', alignItems: 'center',
          gap: '10px', padding: '10px 12px', borderRadius: '8px',
          background: 'var(--surface2)', border: '1px solid var(--border)',
          color: 'var(--muted)', fontSize: '13px', cursor: 'pointer',
        }}>
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>

        {/* Logout */}
        <button onClick={handleLogout} style={{
          width: '100%', display: 'flex', alignItems: 'center',
          gap: '10px', padding: '10px 12px', borderRadius: '8px',
          background: '#FF453A18', border: '1px solid #FF453A33',
          color: '#FF453A', fontSize: '13px', cursor: 'pointer',
        }}>
          <LogOut size={15} /> Sign Out
        </button>

        <div style={{ padding: '4px 12px', fontSize: '11px', color: 'var(--muted)' }}>
          DBMS Project · 2026
        </div>
      </div>
    </aside>
  );
}