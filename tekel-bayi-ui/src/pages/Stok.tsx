import { useState, useEffect } from 'react';
import { api } from '../api';
import { motion } from 'framer-motion';
import { Search, Plus, Trash2, Save, X, ImageIcon, Edit3 } from 'lucide-react';

const CATEGORIES = ['Bira', 'Sigara', 'Viski', 'Votka', 'Rakı', 'Şarap', 'Alkolsüz', 'Atıştırmalık', 'Aksesuar', 'Genel'];

export default function Stok() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ ad: '', fiyat: '', stok_adet: '', kategori: 'Genel', barkod: '', resim_url: '' });
  const [editId, setEditId] = useState<number | null>(null);
  const [editFiyat, setEditFiyat] = useState('');
  const [editStok, setEditStok] = useState('');

  useEffect(() => { fetchProducts(); }, []);
  const fetchProducts = () => api.get('/products').then(setProducts).catch(console.error).finally(() => setLoading(false));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/products', { ...form, fiyat: parseFloat(form.fiyat), stok_adet: parseInt(form.stok_adet) });
    setShowModal(false); setForm({ ad: '', fiyat: '', stok_adet: '', kategori: 'Genel', barkod: '', resim_url: '' }); fetchProducts();
  };

  const startEdit = (p: any) => { setEditId(p.id); setEditFiyat(p.fiyat); setEditStok(p.stok_adet); };
  const saveEdit = async (p: any) => {
    await api.put(`/products/${editId}`, { fiyat: parseFloat(editFiyat), stok_adet: parseInt(editStok), kategori: p.kategori, resim_url: p.resim_url || '' });
    setEditId(null); fetchProducts();
  };
  const handleDelete = async (id: number) => {
    if (!confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;
    await api.delete(`/products/${id}`); fetchProducts();
  };

  const filtered = products.filter(p => p.ad.toLowerCase().includes(search.toLowerCase()) || p.kategori.toLowerCase().includes(search.toLowerCase()) || p.barkod?.includes(search));

  if (loading) return <div className="skeleton" style={{ height: '80vh', borderRadius: 24 }} />;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-header" style={{ marginBottom: 32 }}>
        <div>
          <h1 className="page-title text-gradient">Stok Yönetimi</h1>
          <p className="page-desc">{products.length} aktif ürün</p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowModal(true)}><Plus size={18} /> Yeni Ürün</button>
      </div>

      <div className="glass-panel" style={{ padding: 14, marginBottom: 24, display: 'flex' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: '4px 12px' }}>
          <Search size={18} color="var(--accent-primary)" />
          <input type="text" placeholder="Ürün, kategori veya barkod arayın..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', fontSize: '0.95rem', outline: 'none' }} />
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 700 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.3)' }}>
                <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Ürün</th>
                <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Barkod</th>
                <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Kategori</th>
                <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Fiyat</th>
                <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Stok</th>
                <th style={{ padding: '16px 20px', fontWeight: 600, fontSize: '0.85rem', textAlign: 'right' }}>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, _i) => (
                <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    {p.resim_url ? <img src={p.resim_url} style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover' }} />
                      : <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ImageIcon size={16} color="var(--text-muted)" /></div>}
                    <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{p.ad}</span>
                  </td>
                  <td style={{ padding: '12px 20px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>{p.barkod || '-'}</td>
                  <td style={{ padding: '12px 20px' }}>
                    <span style={{ background: 'rgba(56,189,248,0.08)', color: 'var(--accent-primary)', padding: '4px 10px', borderRadius: 16, fontSize: '0.8rem', fontWeight: 600 }}>{p.kategori}</span>
                  </td>
                  <td style={{ padding: '12px 20px' }}>
                    {editId === p.id ? <input className="input-field" style={{ width: 100, padding: 8, fontSize: '0.9rem' }} type="number" step="0.01" value={editFiyat} onChange={e => setEditFiyat(e.target.value)} />
                      : <span style={{ fontWeight: 700 }}>{p.fiyat.toFixed(0)} ₺</span>}
                  </td>
                  <td style={{ padding: '12px 20px' }}>
                    {editId === p.id ? <input className="input-field" style={{ width: 80, padding: 8, fontSize: '0.9rem' }} type="number" value={editStok} onChange={e => setEditStok(e.target.value)} />
                      : <span style={{ fontWeight: 700, color: p.stok_adet < 10 ? 'var(--danger)' : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          {p.stok_adet < 10 && <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--danger)', boxShadow: '0 0 6px var(--danger)' }} />}
                          {p.stok_adet}
                        </span>}
                  </td>
                  <td style={{ padding: '12px 20px', display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
                    {editId === p.id ? (
                      <>
                        <button onClick={() => saveEdit(p)} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '0.85rem' }}><Save size={14} /> Kaydet</button>
                        <button onClick={() => setEditId(null)} className="btn btn-secondary" style={{ padding: 6 }}><X size={14} /></button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEdit(p)} className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: '0.8rem' }}><Edit3 size={14} /> Düzenle</button>
                        <button onClick={() => handleDelete(p.id)} className="btn btn-danger" style={{ padding: 6 }}><Trash2 size={14} /></button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>Ürün bulunamadı</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel" style={{ width: '100%', maxWidth: 500, padding: 36 }}>
            <h2 style={{ marginBottom: 24, fontWeight: 800, fontSize: '1.3rem' }}>Yeni Ürün Ekle</h2>
            <form onSubmit={handleCreate}>
              <div className="input-group">
                <label>Ürün Adı</label>
                <input autoFocus className="input-field" required value={form.ad} onChange={e => setForm({ ...form, ad: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="input-group">
                  <label>Kategori</label>
                  <select className="input-field" value={form.kategori} onChange={e => setForm({ ...form, kategori: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Barkod</label>
                  <input className="input-field" value={form.barkod} onChange={e => setForm({ ...form, barkod: e.target.value })} placeholder="Opsiyonel" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="input-group">
                  <label>Fiyat (₺)</label>
                  <input type="number" step="0.01" className="input-field" required value={form.fiyat} onChange={e => setForm({ ...form, fiyat: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Stok Adedi</label>
                  <input type="number" className="input-field" required value={form.stok_adet} onChange={e => setForm({ ...form, stok_adet: e.target.value })} />
                </div>
              </div>
              <div className="input-group">
                <label>Resim URL (Opsiyonel)</label>
                <input className="input-field" value={form.resim_url} onChange={e => setForm({ ...form, resim_url: e.target.value })} placeholder="/images/..." />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>İptal</button>
                <button type="submit" className="btn btn-accent" style={{ flex: 2 }}>Ürünü Ekle</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
