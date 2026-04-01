import { useState, useEffect } from 'react';
import { api } from '../api';
import { motion } from 'framer-motion';
import { ScrollText, ShoppingCart, Package, DollarSign, Users } from 'lucide-react';

export default function Loglar() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Tümü');

  useEffect(() => { api.get('/logs').then(setLogs).catch(console.error).finally(() => setLoading(false)); }, []);

  const typeIcons: Record<string, any> = {
    'Satis': ShoppingCart, 'Stok': Package, 'Gider': DollarSign, 'Tahsilat': DollarSign, 'Musteri': Users
  };
  const typeColors: Record<string, string> = {
    'Satis': 'var(--success)', 'Stok': 'var(--accent-primary)', 'Gider': 'var(--danger)', 'Tahsilat': 'var(--warning)', 'Musteri': '#c084fc'
  };

  const types = ['Tümü', ...Array.from(new Set(logs.map(l => l.islem_tipi)))];
  const filtered = filter === 'Tümü' ? logs : logs.filter(l => l.islem_tipi === filter);

  if (loading) return <div className="skeleton" style={{ height: '80vh', borderRadius: 24 }} />;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-header" style={{ marginBottom: 32 }}>
        <div>
          <h1 className="page-title text-gradient">İşlem Logları</h1>
          <p className="page-desc">Dükkanınızda gerçekleşen tüm işlemlerin kronolojik kaydı</p>
        </div>
        <div className="glass-panel" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <ScrollText size={18} color="var(--accent-primary)" />
          <span style={{ fontWeight: 700 }}>{logs.length} Kayıt</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', flexWrap: 'wrap' }}>
        {types.map(t => (
          <button key={t} className={`cat-pill ${filter === t ? 'active' : ''}`} onClick={() => setFilter(t)}>{t}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        {filtered.map((log, i) => {
          const Icon = typeIcons[log.islem_tipi] || ScrollText;
          const color = typeColors[log.islem_tipi] || 'var(--text-secondary)';
          return (
            <motion.div key={log.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
              className="glass-panel" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={16} color={color} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 600, background: `${color}15`, color }}>{log.islem_tipi}</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{log.aciklama}</span>
                </div>
                {log.detay && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{log.detay}</div>}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>{log.created_at}</div>
            </motion.div>
          );
        })}
        {filtered.length === 0 && <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>Log bulunamadı</div>}
      </div>
    </motion.div>
  );
}
