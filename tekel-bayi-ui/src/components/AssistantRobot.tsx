import { useState, useEffect } from 'react';
import { api } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AssistantRobot() {
  const [open, setOpen] = useState(false);
  const [insights, setInsights] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      api.get('/assistant_insights').then(res => setInsights(res.insights)).catch(() => {});
    }
  }, [open]);

  const typeColors: Record<string, string> = {
    warning: 'var(--warning)', success: 'var(--success)', info: 'var(--accent-primary)', danger: 'var(--danger)'
  };

  return (
    <>
      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
        style={{
          position: 'fixed', bottom: 32, right: 32, width: 60, height: 60,
          borderRadius: 30, background: 'var(--accent-gradient)',
          border: 'none', cursor: 'pointer', zIndex: 1000,
          boxShadow: '0 0 30px rgba(129,140,248,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
        }}
      >
        <Sparkles size={26} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: 300, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 300, scale: 0.9 }}
            className="glass-panel"
            style={{
              position: 'fixed', bottom: 104, right: 32, width: 370,
              padding: 0, zIndex: 1000, borderRadius: 24,
              border: '1px solid rgba(129,140,248,0.3)', overflow: 'hidden'
            }}
          >
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Sparkles size={18} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Tekel AI Asistan</h3>
              </div>
              <button onClick={() => setOpen(false)}><X size={18} color="var(--text-secondary)" /></button>
            </div>

            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 320, overflowY: 'auto' }}>
              {insights.map((ins, idx) => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * idx }}
                  key={idx}
                  style={{
                    background: 'rgba(0,0,0,0.3)', padding: 14, borderRadius: 14,
                    borderLeft: `3px solid ${typeColors[ins.type] || 'var(--accent-primary)'}`,
                    fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.5
                  }}
                >
                  {ins.text}
                </motion.div>
              ))}
              {insights.length === 0 && (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Her sey yolunda patron!
                </div>
              )}
            </div>

            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: 8 }}>
              <button onClick={() => { navigate('/stok'); setOpen(false); }} className="btn btn-secondary" style={{ flex: 1, padding: '8px 12px', fontSize: '0.8rem' }}>
                Stok <ArrowRight size={14} />
              </button>
              <button onClick={() => { navigate('/veresiye'); setOpen(false); }} className="btn btn-secondary" style={{ flex: 1, padding: '8px 12px', fontSize: '0.8rem' }}>
                Veresiye <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
