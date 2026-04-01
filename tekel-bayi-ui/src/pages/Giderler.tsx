import { useState, useEffect } from 'react';
import { api } from '../api';
import { motion } from 'framer-motion';
import { Plus, TrendingDown } from 'lucide-react';

export default function Giderler() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [period, setPeriod] = useState('month');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ baslik: '', tutar: '', kategori: 'Kira', aciklama: '' });

  useEffect(() => { fetchExpenses(); }, [period]);

  const fetchExpenses = () => {
    setLoading(true);
    api.get(`/expenses?period=${period}`).then(d => { setExpenses(d.expenses); setTotal(d.total); }).catch(console.error).finally(() => setLoading(false));
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.baslik || !form.tutar) return;
    await api.post('/expenses', { ...form, tutar: parseFloat(form.tutar) });
    setShowAdd(false); setForm({ baslik: '', tutar: '', kategori: 'Kira', aciklama: '' }); fetchExpenses();
  };

  const catColors: Record<string, string> = { Kira: '#f472b6', Elektrik: '#fbbf24', Su: '#38bdf8', 'Tedarikçi': '#818cf8', Personel: '#34d399', 'Diğer': '#94a3b8' };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-header" style={{ marginBottom: 32 }}>
        <div>
          <h1 className="page-title text-gradient">Gider Takibi</h1>
          <p className="page-desc">Kira, fatura ve tedarikçi giderleriniz</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="glass-panel" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <TrendingDown color="var(--danger)" size={20} />
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Toplam Gider</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--danger)' }}>{total.toFixed(0)} ₺</div>
            </div>
          </div>
          <button className="btn btn-accent" onClick={() => setShowAdd(true)}><Plus size={18} /> Gider Ekle</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {[['week', 'Bu Hafta'], ['month', 'Bu Ay'], ['all', 'Tümü']].map(([k, v]) => (
          <button key={k} className={`cat-pill ${period === k ? 'active' : ''}`} onClick={() => setPeriod(k)}>{v}</button>
        ))}
      </div>

      {loading ? <div className="skeleton" style={{ height: 400 }} /> : (
        <div style={{ display: 'grid', gap: 12 }}>
          {expenses.map(e => (
            <div key={e.id} className="glass-panel" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 8, height: 40, borderRadius: 4, background: catColors[e.kategori] || '#666' }} />
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>{e.baslik}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{e.kategori} • {e.created_at?.substring(0, 10)}</div>
                </div>
              </div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--danger)' }}>-{e.tutar.toFixed(0)} ₺</div>
            </div>
          ))}
          {expenses.length === 0 && <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>Gider kaydı yok</div>}
        </div>
      )}

      {showAdd && (
        <div className="modal-overlay">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel" style={{ width: '100%', maxWidth: 440, padding: 36 }}>
            <h2 style={{ marginBottom: 20, fontWeight: 800, fontSize: '1.3rem' }}>Yeni Gider</h2>
            <form onSubmit={handleAdd}>
              <div className="input-group">
                <label>Gider Başlığı</label>
                <input autoFocus className="input-field" required value={form.baslik} onChange={e => setForm({ ...form, baslik: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="input-group">
                  <label>Tutar (₺)</label>
                  <input type="number" step="0.01" className="input-field" required value={form.tutar} onChange={e => setForm({ ...form, tutar: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Kategori</label>
                  <select className="input-field" value={form.kategori} onChange={e => setForm({ ...form, kategori: e.target.value })}>
                    {Object.keys(catColors).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="input-group">
                <label>Açıklama (Opsiyonel)</label>
                <input className="input-field" value={form.aciklama} onChange={e => setForm({ ...form, aciklama: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="button" onClick={() => setShowAdd(false)} className="btn btn-secondary" style={{ flex: 1 }}>İptal</button>
                <button type="submit" className="btn btn-accent" style={{ flex: 1.5 }}>Kaydet</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
