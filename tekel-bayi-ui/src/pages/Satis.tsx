import { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingCart, Trash2, CheckCircle, CreditCard, Banknote, Users, Receipt, X } from 'lucide-react';

const CAT_COLORS: Record<string, string> = {
  'Bira': '#f59e0b', 'Sigara': '#ef4444', 'Viski': '#c084fc', 'Votka': '#818cf8',
  'Raki': '#38bdf8', 'Sarap': '#f472b6', 'Alkolsuz': '#34d399', 'Atistirmalik': '#fb923c',
  'Aksesuar': '#94a3b8', 'Genel': '#64748b',
  'Rakı': '#38bdf8', 'Şarap': '#f472b6', 'Alkolsüz': '#34d399', 'Atıştırmalık': '#fb923c'
};

const CAT_ICONS: Record<string, string> = {
  'Bira': '🍺', 'Sigara': '🚬', 'Viski': '🥃', 'Votka': '🍸', 'Raki': '🍶',
  'Sarap': '🍷', 'Alkolsuz': '🥤', 'Atistirmalik': '🍿', 'Aksesuar': '🔥', 'Genel': '📦',
  'Rakı': '🍶', 'Şarap': '🍷', 'Alkolsüz': '🥤', 'Atıştırmalık': '🍿'
};

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
  return Math.abs(h);
}

function ProductImage({ src, kategori, ad }: { src: string; kategori: string; ad: string }) {
  const [failed, setFailed] = useState(false);
  const catColor = CAT_COLORS[kategori] || '#64748b';
  const icon = CAT_ICONS[kategori] || '📦';
  // Her ürün adından benzersiz renk üret
  const h = hashStr(ad);
  const hue = h % 360;
  const sat = 40 + (h % 30);
  const light1 = 25 + (h % 15);
  const light2 = 10 + (h % 10);
  const angle = (h % 4) * 45 + 120;
  const initials = ad.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase();

  if (!src || failed) {
    return (
      <div style={{
        width: '100%', height: '100%',
        background: `linear-gradient(${angle}deg, hsl(${hue},${sat}%,${light1}%), hsl(${hue},${sat}%,${light2}%))`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', top: -20, right: -20, width: 80, height: 80,
          borderRadius: '50%', background: `${catColor}15`,
        }} />
        <span style={{ fontSize: '2.2rem', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>{icon}</span>
        <span style={{
          fontSize: '0.7rem', color: 'rgba(255,255,255,0.85)', fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.12em',
          textShadow: '0 1px 3px rgba(0,0,0,0.5)', textAlign: 'center', padding: '0 8px',
          maxWidth: '90%', lineHeight: 1.2
        }}>{ad.length > 18 ? initials : ad}</span>
        <span style={{
          position: 'absolute', bottom: 6, right: 8,
          fontSize: '0.55rem', color: `${catColor}aa`, fontWeight: 600,
          textTransform: 'uppercase', letterSpacing: '0.1em'
        }}>{kategori}</span>
      </div>
    );
  }

  return (
    <img
      src={src} alt={ad}
      onError={() => setFailed(true)}
      loading="lazy"
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    />
  );
}

export default function Satis() {
  const [products, setProducts] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tümü');
  const [cart, setCart] = useState<any[]>([]);
  const [checkoutAnim, setCheckoutAnim] = useState(false);
  const [paymentType, setPaymentType] = useState('Nakit');
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([api.get('/products'), api.get('/customers')])
      .then(([p, c]) => { setProducts(p); setCustomers(c); }).catch(console.error);
  }, []);

  const categories = ['Tümü', ...Array.from(new Set(products.map(p => p.kategori)))];

  const addToCart = (p: any) => {
    if (p.stok_adet < 1) return;
    const exist = cart.find(x => x.id === p.id);
    if (exist) {
      if (exist.qty >= p.stok_adet) return;
      setCart(cart.map(x => x.id === p.id ? { ...x, qty: x.qty + 1 } : x));
    } else {
      setCart([...cart, { ...p, qty: 1 }]);
    }
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = products.find(p => p.barkod === search.trim());
    if (matched) { addToCart(matched); setSearch(''); }
  };

  const removeFromCart = (id: number) => setCart(cart.filter(x => x.id !== id));
  const updateQty = (id: number, d: number) => {
    const item = cart.find(x => x.id === id);
    const prod = products.find(p => p.id === id);
    if (!item || !prod) return;
    const nq = item.qty + d;
    if (nq < 1 || nq > prod.stok_adet) return;
    setCart(cart.map(x => x.id === id ? { ...x, qty: nq } : x));
  };

  const checkout = async () => {
    if (!cart.length) return;
    if (paymentType === 'Veresiye' && !selectedCustomerId) { alert("Müşteri seçin"); return; }
    try {
      setCheckoutAnim(true);
      await api.post('/sales', {
        items: cart.map(c => ({ urun_id: c.id, adet: c.qty })),
        odeme_tipi: paymentType,
        musteri_id: paymentType === 'Veresiye' ? selectedCustomerId : null
      });
      setTimeout(() => {
        setCart([]); setPaymentType('Nakit'); setSelectedCustomerId(null); setCheckoutAnim(false);
        Promise.all([api.get('/products'), api.get('/customers')]).then(([p, c]) => { setProducts(p); setCustomers(c); });
      }, 1500);
    } catch { alert("Hata!"); setCheckoutAnim(false); }
  };

  const filtered = products.filter(p => {
    const matchCat = activeCategory === 'Tümü' || p.kategori === activeCategory;
    const matchSearch = !search || p.ad.toLowerCase().includes(search.toLowerCase()) || p.barkod?.includes(search);
    return matchCat && matchSearch;
  });

  const subtotal = cart.reduce((a, c) => a + c.fiyat * c.qty, 0);

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 120px)', gap: 24 }}>
      {/* SOL — ÜRÜNLER */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Arama */}
        <form onSubmit={handleBarcodeSubmit} style={{ marginBottom: 16 }}>
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px' }}>
            <Search size={20} color="var(--accent-primary)" />
            <input ref={searchRef} autoFocus type="text" placeholder="Barkod okutun veya ürün adı yazın..."
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', fontSize: '1rem', outline: 'none' }} />
            {search && <button type="button" onClick={() => setSearch('')} style={{ color: 'var(--text-muted)' }}><X size={16} /></button>}
          </div>
        </form>

        {/* Kategoriler */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, overflowX: 'auto', paddingBottom: 4, flexShrink: 0 }}>
          {categories.map(c => {
            const color = CAT_COLORS[c] || 'var(--accent-primary)';
            const isActive = activeCategory === c;
            return (
              <button key={c} onClick={() => setActiveCategory(c)}
                style={{
                  padding: '10px 18px', borderRadius: 50, fontWeight: 600, fontSize: '0.88rem',
                  whiteSpace: 'nowrap', cursor: 'pointer', transition: 'all 0.25s',
                  background: isActive ? color : 'rgba(255,255,255,0.03)',
                  color: isActive ? '#000' : 'var(--text-secondary)',
                  border: isActive ? 'none' : '1px solid rgba(255,255,255,0.06)',
                  boxShadow: isActive ? `0 4px 18px ${color}40` : 'none'
                }}>
                {c !== 'Tümü' && <span style={{ marginRight: 6 }}>{CAT_ICONS[c] || ''}</span>}{c}
              </button>
            );
          })}
        </div>

        {/* Ürün Grid */}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingRight: 4 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 14, alignContent: 'start' }}>
            {filtered.map(p => {
              const inCart = cart.find(x => x.id === p.id)?.qty || 0;
              const rem = p.stok_adet - inCart;
              const color = CAT_COLORS[p.kategori] || '#64748b';
              return (
                <motion.div key={p.id}
                  whileHover={{ y: -3, boxShadow: `0 8px 24px rgba(0,0,0,0.5)` }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => addToCart(p)}
                  style={{
                    cursor: rem > 0 ? 'pointer' : 'not-allowed',
                    opacity: rem > 0 ? 1 : 0.3,
                    borderRadius: 18, overflow: 'hidden',
                    background: 'rgba(255,255,255,0.015)',
                    border: inCart > 0 ? `2px solid ${color}60` : '1px solid rgba(255,255,255,0.04)',
                    transition: 'all 0.2s',
                  }}>
                  {/* Resim */}
                  <div style={{ position: 'relative', width: '100%', height: 120, overflow: 'hidden' }}>
                    <ProductImage src={p.resim_url} kategori={p.kategori} ad={p.ad} />
                    
                    {rem === 0 && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#ef4444', fontSize: '0.85rem', letterSpacing: '0.15em' }}>
                        TÜKENDİ
                      </div>
                    )}
                    {/* Kategori tag */}
                    <div style={{ position: 'absolute', top: 8, left: 8, background: `${color}dd`, color: '#000', padding: '2px 8px', borderRadius: 10, fontSize: '0.65rem', fontWeight: 700, backdropFilter: 'blur(4px)' }}>
                      {p.kategori}
                    </div>
                    {/* Sepetteki adet */}
                    {inCart > 0 && (
                      <div style={{ position: 'absolute', top: 8, right: 8, background: '#38bdf8', color: '#000', width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', boxShadow: '0 2px 8px rgba(56,189,248,0.5)' }}>
                        {inCart}
                      </div>
                    )}
                  </div>
                  {/* Info */}
                  <div style={{ padding: '10px 12px 12px' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 6, lineHeight: 1.3, minHeight: 36, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {p.ad}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color, fontWeight: 800, fontSize: '1.1rem' }}>{p.fiyat.toFixed(0)} ₺</span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: rem < 10 ? '#ef4444' : 'var(--text-muted)', background: rem < 10 ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.04)', padding: '2px 7px', borderRadius: 6 }}>
                        {rem} adet
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)' }}>
              <Search size={40} style={{ opacity: 0.15, marginBottom: 12 }} /><div>Ürün bulunamadı</div>
            </div>
          )}
        </div>
      </div>

      {/* SAĞ — KASA */}
      <div style={{ width: 360, minWidth: 360, display: 'flex', flexDirection: 'column', background: 'rgba(11,16,22,0.95)', borderRadius: 22, border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
        <div style={{ padding: '16px 22px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(0,0,0,0.2)' }}>
          <ShoppingCart size={20} color="#38bdf8" />
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, flex: 1 }}>Kasa Sepeti</h2>
          <span style={{ background: '#38bdf8', color: '#000', width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.8rem' }}>{cart.length}</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <AnimatePresence>
            {cart.map(item => {
              const c = CAT_COLORS[item.kategori] || '#666';
              return (
                <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30, height: 0 }} key={item.id}
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: 14, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 4, height: 36, borderRadius: 2, background: c, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.ad}</div>
                    <div style={{ color: c, fontWeight: 700, fontSize: '0.8rem' }}>{(item.fiyat * item.qty).toFixed(0)} ₺</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(0,0,0,0.35)', borderRadius: 18, padding: '2px 5px' }}>
                    <button onClick={e => { e.stopPropagation(); updateQty(item.id, -1); }} style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>-</button>
                    <span style={{ fontWeight: 700, width: 15, textAlign: 'center', fontSize: '0.8rem' }}>{item.qty}</span>
                    <button onClick={e => { e.stopPropagation(); updateQty(item.id, 1); }} style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(255,255,255,0.13)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>+</button>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} style={{ padding: 3, color: '#ef4444', opacity: 0.5 }}><Trash2 size={13} /></button>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {!cart.length && !checkoutAnim && (
            <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Receipt size={40} opacity={0.1} style={{ margin: '0 auto 10px' }} /><div style={{ fontSize: '0.82rem' }}>Ürün tıklayın veya barkod okutun</div>
            </div>
          )}
          {checkoutAnim && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ margin: 'auto', textAlign: 'center', color: '#10b981' }}>
              <CheckCircle size={52} style={{ margin: '0 auto 10px' }} /><h3 style={{ fontSize: '1.05rem' }}>Satış Tamamlandı!</h3>
            </motion.div>
          )}
        </div>

        <div style={{ padding: '14px 18px', background: 'rgba(0,0,0,0.4)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginBottom: 12 }}>
            {[{ l: 'Nakit', v: 'Nakit', i: Banknote, c: '#10b981' }, { l: 'Kart', v: 'Kredi Karti', i: CreditCard, c: '#818cf8' }, { l: 'Veresiye', v: 'Veresiye', i: Users, c: '#f59e0b' }].map(t => (
              <button key={t.v} onClick={() => setPaymentType(t.v)} style={{
                padding: '9px 6px', borderRadius: 12, fontSize: '0.78rem', fontWeight: 600,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, transition: 'all 0.2s',
                background: paymentType === t.v ? t.c : 'rgba(255,255,255,0.03)',
                color: paymentType === t.v ? '#000' : 'var(--text-secondary)',
                border: paymentType === t.v ? 'none' : '1px solid rgba(255,255,255,0.05)'
              }}><t.i size={13} /> {t.l}</button>
            ))}
          </div>
          <AnimatePresence>
            {paymentType === 'Veresiye' && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ marginBottom: 12, overflow: 'hidden' }}>
                <select className="input-field" style={{ width: '100%', padding: 9, fontSize: '0.85rem' }}
                  value={selectedCustomerId || ''} onChange={e => setSelectedCustomerId(parseInt(e.target.value))}>
                  <option value="" disabled>Müşteri Seçin...</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.ad_soyad} ({c.aktif_borc.toFixed(0)}₺)</option>)}
                </select>
              </motion.div>
            )}
          </AnimatePresence>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: 12 }}>
            <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Toplam</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#38bdf8' }}>{subtotal.toFixed(2)} ₺</span>
          </div>
          <button onClick={checkout} disabled={!cart.length || checkoutAnim} style={{
            width: '100%', height: 48, fontSize: '1rem', fontWeight: 700, borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s',
            background: cart.length ? (paymentType === 'Veresiye' ? '#f59e0b' : '#38bdf8') : 'rgba(255,255,255,0.03)',
            color: cart.length ? '#000' : 'var(--text-muted)', border: 'none', cursor: cart.length ? 'pointer' : 'not-allowed',
            boxShadow: cart.length ? '0 4px 16px rgba(56,189,248,0.3)' : 'none'
          }}>
            <CheckCircle size={18} /> {checkoutAnim ? 'İşleniyor...' : paymentType === 'Veresiye' ? 'Veresiye Yaz' : 'Ödeme Al'}
          </button>
        </div>
      </div>
    </div>
  );
}
