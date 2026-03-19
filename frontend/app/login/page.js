'use client';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'next/navigation';
import { BrainCircuit } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    const { error } = isSignup
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push('/');
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px',
    background: '#1a1a1a', border: '1px solid #2a2a2a',
    borderRadius: '10px', color: '#f5f5f7',
    fontSize: '14px', outline: 'none',
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#080808',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Outfit, sans-serif',
    }}>
      <div style={{
        width: '100%', maxWidth: '400px',
        padding: '40px', background: '#111',
        border: '1px solid #2a2a2a', borderRadius: '20px',
        boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
      }}>
        {/* Logo */}
        <div style={{
  width: '56px', height: '56px', borderRadius: '16px',
  background: 'linear-gradient(135deg, #0A84FF22, #BF5AF222)',
  border: '1px solid #0A84FF33',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  margin: '0 auto 12px',
}}>
  <BrainCircuit size={28} color="#0A84FF" />
</div>

        {/* Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#6e6e73', display: 'block', marginBottom: '6px' }}>
              Email
            </label>
            <input
              type="email"
              placeholder="apple@demandiq.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#6e6e73', display: 'block', marginBottom: '6px' }}>
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              style={inputStyle}
            />
          </div>

          {error && (
            <div style={{
              padding: '10px 14px', background: '#FF453A18',
              border: '1px solid #FF453A33', borderRadius: '8px',
              fontSize: '13px', color: '#FF453A',
            }}>
              {error}
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading} style={{
            width: '100%', padding: '13px',
            background: 'linear-gradient(135deg, #0A84FF, #BF5AF2)',
            border: 'none', borderRadius: '10px',
            color: '#fff', fontSize: '14px', fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            marginTop: '4px', opacity: loading ? 0.7 : 1,
            transition: 'opacity 0.2s',
          }}>
            {loading ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '13px', color: '#6e6e73' }}>
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <span
              onClick={() => { setIsSignup(!isSignup); setError(''); }}
              style={{ color: '#0A84FF', cursor: 'pointer' }}>
              {isSignup ? 'Sign in' : 'Sign up'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}