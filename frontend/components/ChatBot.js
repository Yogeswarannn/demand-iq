'use client';
import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles } from 'lucide-react';

const API = 'http://localhost:5000';

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hey! 👋 Ask me anything about your sales, inventory or predictions!\n\nTry:\n• Which product sold most in December?\n• What should I reorder?\n• How are AirPods trending?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/sales`).then(r => r.json()),
      fetch(`${API}/inventory`).then(r => r.json()),
      fetch(`${API}/predictions`).then(r => r.json()),
      fetch(`${API}/products`).then(r => r.json()),
    ]).then(([s, i, p, pr]) => {
      setContext({ sales: s, inventory: i, predictions: p, products: pr });
    });
  }, []);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = async () => {
    if (!input.trim() || loading || !context) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const history = [...messages, userMsg].map(m => ({
      role: m.role, content: m.content
    }));

    const system = `You are a friendly retail data assistant for a demand prediction system.
You have access to this real data:
SALES: ${JSON.stringify(context.sales.slice(0, 30))}
INVENTORY: ${JSON.stringify(context.inventory)}
PREDICTIONS: ${JSON.stringify(context.predictions.slice(0, 20))}
PRODUCTS: ${JSON.stringify(context.products)}
Answer concisely in 2-4 sentences max. Be friendly and use actual numbers from the data.`;

    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history, system }),
    });

    const data = await res.json();
    setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
    setLoading(false);
  };

  return (
    <>
      {/* Chat Window */}
      {open && (
        <div style={{
          position: 'fixed', bottom: '90px', right: '24px',
          width: '360px', height: '500px',
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: '16px', boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
          display: 'flex', flexDirection: 'column',
          zIndex: 1000, overflow: 'hidden',
          animation: 'popIn 0.2s ease',
        }}>

          {/* Header */}
          <div style={{
            padding: '16px 18px',
            background: 'linear-gradient(135deg, #0A84FF22, #BF5AF222)',
            borderBottom: '1px solid var(--border)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #0A84FF, #BF5AF2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Sparkles size={15} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>Data Assistant</div>
                <div style={{ fontSize: '11px', color: 'var(--accent2)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent2)', display: 'inline-block' }} />
                  Online · Knows your data
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{
              background: 'var(--surface2)', border: '1px solid var(--border)',
              borderRadius: '8px', padding: '6px', cursor: 'pointer', color: 'var(--muted)',
              display: 'flex', alignItems: 'center',
            }}>
              <X size={14} />
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '16px',
            display: 'flex', flexDirection: 'column', gap: '12px',
          }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                display: 'flex', gap: '8px',
                flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
                alignItems: 'flex-start',
              }}>
                <div style={{
                  width: '26px', height: '26px', borderRadius: '50%', flexShrink: 0,
                  background: m.role === 'user' ? '#0A84FF18' : '#BF5AF218',
                  border: `1px solid ${m.role === 'user' ? '#0A84FF33' : '#BF5AF233'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: m.role === 'user' ? '#0A84FF' : '#BF5AF2',
                }}>
                  {m.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                </div>
                <div style={{
                  maxWidth: '80%', padding: '10px 13px', fontSize: '13px',
                  lineHeight: '1.6', whiteSpace: 'pre-wrap',
                  background: m.role === 'user' ? '#0A84FF18' : 'var(--surface2)',
                  border: `1px solid ${m.role === 'user' ? '#0A84FF33' : 'var(--border)'}`,
                  borderRadius: m.role === 'user' ? '12px 2px 12px 12px' : '2px 12px 12px 12px',
                  color: 'var(--text)',
                }}>
                  {m.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '26px', height: '26px', borderRadius: '50%',
                  background: '#BF5AF218', border: '1px solid #BF5AF233',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#BF5AF2',
                }}>
                  <Bot size={12} />
                </div>
                <div style={{
                  background: 'var(--surface2)', border: '1px solid var(--border)',
                  borderRadius: '2px 12px 12px 12px',
                  padding: '12px 16px', display: 'flex', gap: '4px', alignItems: 'center',
                }}>
                  {[0, 1, 2].map(j => (
                    <div key={j} style={{
                      width: '5px', height: '5px', borderRadius: '50%',
                      background: 'var(--muted)',
                      animation: `bounce 1s infinite ${j * 0.15}s`,
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '12px', borderTop: '1px solid var(--border)',
            display: 'flex', gap: '8px',
          }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              placeholder="Ask about your data..."
              style={{
                flex: 1, padding: '10px 13px', fontSize: '13px',
                background: 'var(--surface2)', border: '1px solid var(--border)',
                borderRadius: '8px', color: 'var(--text)',
              }}
            />
            <button onClick={send} disabled={loading || !input.trim()} style={{
              padding: '10px 13px',
              background: loading || !input.trim() ? 'var(--surface2)' : 'var(--accent)',
              border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer',
              color: loading || !input.trim() ? 'var(--muted)' : '#fff',
              display: 'flex', alignItems: 'center', transition: 'all 0.15s',
            }}>
              <Send size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button onClick={() => setOpen(!open)} style={{
        position: 'fixed', bottom: '24px', right: '24px',
        width: '52px', height: '52px', borderRadius: '50%',
        background: open ? 'var(--surface2)' : 'linear-gradient(135deg, #0A84FF, #BF5AF2)',
        border: open ? '1px solid var(--border)' : 'none',
        cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#fff', zIndex: 1001, transition: 'all 0.2s ease',
      }}>
        {open ? <X size={18} color="var(--muted)" /> : <MessageCircle size={20} />}
      </button>

      <style>{`
        @keyframes popIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </>
  );
}