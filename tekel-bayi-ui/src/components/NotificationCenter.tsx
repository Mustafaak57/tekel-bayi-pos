import { useState, useEffect } from 'react';
import { api } from '../api';
import { Bell, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState<any[]>([]);

  useEffect(() => {
    api.get('/notifications').then(setNotifs).catch(() => {});
    const interval = setInterval(() => {
      api.get('/notifications').then(setNotifs).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => setOpen(!open)} style={{ position: 'relative', padding: 10, borderRadius: 12, background: 'rgba(255,255,255,0.05)' }}>
        <Bell size={20} />
        {notifs.length > 0 && (
          <span style={{ position: 'absolute', top: 4, right: 4, width: 10, height: 10, borderRadius: '50%', background: 'var(--danger)', boxShadow: '0 0 8px var(--danger)' }} />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="glass-panel"
            style={{ position: 'absolute', top: 52, right: 0, width: 360, maxHeight: 440, overflowY: 'auto', zIndex: 100, padding: 0, border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Bildirimler ({notifs.length})</h3>
              <button onClick={() => setOpen(false)}><X size={16} /></button>
            </div>

            {notifs.length === 0 && (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Bildirim yok, her sey yolunda!
              </div>
            )}

            {notifs.map((n, i) => (
              <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.03)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ padding: 8, borderRadius: 10, background: n.type === 'danger' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)', flexShrink: 0 }}>
                  <AlertTriangle size={16} color={n.type === 'danger' ? 'var(--danger)' : 'var(--warning)'} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 2 }}>{n.title}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{n.message}</div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
