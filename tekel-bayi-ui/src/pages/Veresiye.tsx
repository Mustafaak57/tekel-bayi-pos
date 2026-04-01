import { useState, useEffect } from 'react';
import { api } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, DollarSign, Wallet, UserPlus } from 'lucide-react';

export default function Veresiye() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [payModal, setPayModal] = useState<any>(null);
  const [payAmount, setPayAmount] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  useEffect(() => { fetchCustomers(); }, []);
  const fetchCustomers = () => api.get('/customers').then(setCustomers).catch(console.error).finally(() => setLoading(false));

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payAmount || parseFloat(payAmount) <= 0) return;
    await api.post(`/customers/${payModal.id}/pay`, { tutar: parseFloat(payAmount) });
    setPayModal(null); setPayAmount(''); fetchCustomers();
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await api.post('/customers', { ad_soyad: newName, telefon: newPhone || null });
    setShowAdd(false); setNewName(''); setNewPhone(''); fetchCustomers();
  };

  const totalDebt = customers.reduce((a, c) => a + c.aktif_borc, 0);

  if (loading) return <div className="skeleton" style={{ height: '80vh', borderRadius: 24 }} />;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-header" style={{ marginBottom: 32 }}>
        <div>
          <h1 className="page-title text-gradient">Veresiye Defteri</h1>
          <p className="page-desc">Müşteri borçları ve tahsilatlarınız</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="glass-panel" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Wallet color="var(--danger)" size={20} />
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Toplam Alacak</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{totalDebt.toFixed(0)} ₺</div>
            </div>
          </div>
          <button className="btn btn-accent" onClick={() => setShowAdd(true)}><UserPlus size={18} /> Müşteri Ekle</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        <AnimatePresence>
          {customers.map(c => (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} key={c.id} className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem', color: '#fff' }}>
                  {c.ad_soyad.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{c.ad_soyad}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}><Phone size={11} /> {c.telefon || '-'}</div>
                </div>
              </div>

              <div style={{ padding: 14, background: 'rgba(0,0,0,0.3)', borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Borç:</span>
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: c.aktif_borc > 0 ? 'var(--danger)' : 'var(--success)' }}>{c.aktif_borc.toFixed(2)} ₺</span>
              </div>

              <button onClick={() => setPayModal(c)} disabled={c.aktif_borc <= 0} className="btn btn-secondary" style={{ width: '100%', opacity: c.aktif_borc > 0 ? 1 : 0.4 }}>
                <DollarSign size={16} /> Tahsilat Yap
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {payModal && (
        <div className="modal-overlay">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel" style={{ width: '100%', maxWidth: 400, padding: 36 }}>
            <h2 style={{ marginBottom: 12, fontWeight: 800, fontSize: '1.3rem' }}>Tahsilat</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>{payModal.ad_soyad} — Borç: {payModal.aktif_borc.toFixed(2)} ₺</p>
            <form onSubmit={handlePay}>
              <div className="input-group">
                <label>Ödenen Tutar (₺)</label>
                <input autoFocus type="number" step="0.01" max={payModal.aktif_borc} className="input-field" required value={payAmount} onChange={e => setPayAmount(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button type="button" onClick={() => setPayModal(null)} className="btn btn-secondary" style={{ flex: 1 }}>İptal</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1.5, background: 'var(--success)', color: '#fff' }}>Onayla</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {showAdd && (
        <div className="modal-overlay">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel" style={{ width: '100%', maxWidth: 400, padding: 36 }}>
            <h2 style={{ marginBottom: 20, fontWeight: 800, fontSize: '1.3rem' }}>Yeni Müşteri</h2>
            <form onSubmit={handleAddCustomer}>
              <div className="input-group">
                <label>Ad Soyad</label>
                <input autoFocus className="input-field" required value={newName} onChange={e => setNewName(e.target.value)} />
              </div>
              <div className="input-group">
                <label>Telefon (Opsiyonel)</label>
                <input className="input-field" value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="05XX..." />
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
