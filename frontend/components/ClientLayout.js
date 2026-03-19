'use client';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import ChatBot from './ChatBot';
import AuthGuard from './AuthGuard';

export default function ClientLayout({ children }) {
  const path = usePathname();
  const isLoginPage = path === '/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <AuthGuard>
      <div style={{ display: 'flex' }}>
        <Sidebar />
        <main style={{
          marginLeft: '220px', flex: 1,
          minHeight: '100vh', padding: '36px',
          background: 'var(--bg)',
        }}>
          {children}
        </main>
        <ChatBot />
      </div>
    </AuthGuard>
  );
}