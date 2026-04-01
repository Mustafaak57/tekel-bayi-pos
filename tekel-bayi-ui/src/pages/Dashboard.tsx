import { useEffect, useState } from 'react';
import { api } from '../api';
import { TrendingUp, Package, AlertOctagon, Banknote, CreditCard, FileText, DollarSign, Users, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#fb7185', '#34d399', '#fbbf24'];

export default function Dashboard() {
  const [s, setS] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/dashboard').then(setS).catch(console.error).finally(() => setLoading(false)); }, []);

  if (loading) return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div className="skeleton" style={{ height: 80, width: 300 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
        {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton" style={{ height: 120 }} />)}
      </div>
      <div className="skeleton" style={{ height: 350 }} />
    </div>
  );

  const handleZReport = () => {
    const report = `
━━━━━━━━━ Z RAPORU ━━━━━━━━━
Tarih: ${new Date().toLocaleDateString('tr-TR')}
Saat: ${new Date().toLocaleTimeString('tr-TR')}

NAKİT KASA: ${s.nakit_kasa.toFixed(2)} ₺
KREDİ KARTI: ${s.kart_kasa.toFixed(2)} ₺

GÜNLÜK CİRO: ${s.bugunku_ciro.toFixed(2)} ₺
İŞLEM SAYISI: ${s.bugun_islem_sayisi}

AYLIK CİRO: ${s.aylik_ciro.toFixed(2)} ₺
AYLIK GİDER: ${s.aylik_gider.toFixed(2)} ₺
KÂR/ZARAR: ${s.kar_zarar.toFixed(2)} ₺
━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();
    alert(report);
  };

  const cards = [
    { title: 'Bugün Ciro', value: `${s.bugunku_ciro.toFixed(0)} ₺`, icon: TrendingUp, color: 'var(--success)', sub: `%${s.ciro_artis.toFixed(0)} ${s.ciro_artis >= 0 ? 'artış' : 'düşüş'}` },
    { title: 'Nakit Kasa', value: `${s.nakit_kasa.toFixed(0)} ₺`, icon: Banknote, color: 'var(--accent-primary)', sub: 'Bugünkü nakit' },
    { title: 'POS Kart', value: `${s.kart_kasa.toFixed(0)} ₺`, icon: CreditCard, color: '#818cf8', sub: 'Bugünkü kart' },
    { title: 'İşlem Sayısı', value: s.bugun_islem_sayisi, icon: ShoppingBag, color: '#c084fc', sub: 'Bugünkü fiş' },
    { title: 'Aylık Kâr', value: `${s.kar_zarar.toFixed(0)} ₺`, icon: DollarSign, color: s.kar_zarar >= 0 ? 'var(--success)' : 'var(--danger)', sub: `Ciro: ${s.aylik_ciro.toFixed(0)}₺ - Gider: ${s.aylik_gider.toFixed(0)}₺` },
    { title: 'Kritik Stok', value: s.kritik_stok_sayisi, icon: AlertOctagon, color: 'var(--danger)', sub: '10 altı ürün' },
    { title: 'Toplam Ürün', value: s.toplam_urun, icon: Package, color: 'var(--accent-primary)', sub: 'Aktif katalog' },
    { title: 'Açık Hesap', value: `${s.toplam_veresiye.toFixed(0)} ₺`, icon: Users, color: 'var(--warning)', sub: 'Toplam veresiye' },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) {
      return (
        <div className="glass-panel" style={{ padding: '10px 14px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{label}</p>
          <p style={{ margin: 0, color: 'var(--accent-primary)', fontWeight: 700, fontSize: '1.1rem' }}>{payload[0].value.toFixed(2)} ₺</p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title text-gradient">Dashboard</h1>
          <p className="page-desc">Dükkanınızın anlık durumu ve raporları</p>
        </div>
        <button className="btn btn-secondary" onClick={handleZReport}><FileText size={18} /> Z Raporu</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 32 }}>
        {cards.map((c, i) => (
          <motion.div key={i} className="glass-panel" style={{ padding: '22px 20px', position: 'relative', overflow: 'hidden' }}
            whileHover={{ y: -3, boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
            <div style={{ position: 'absolute', top: -40, right: -40, width: 80, height: 80, background: c.color, filter: 'blur(50px)', opacity: 0.12, borderRadius: '50%' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>{c.title}</span>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: 8, borderRadius: 10 }}><c.icon color={c.color} size={20} /></div>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>{c.value}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.sub}</div>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24, marginBottom: 32 }}>
        <div className="glass-panel" style={{ padding: 28 }}>
          <h2 style={{ marginBottom: 24, fontWeight: 700, fontSize: '1.1rem' }}>7 Günlük Ciro Trendi</h2>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={s.chart_data}>
                <defs>
                  <linearGradient id="colorCiro" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="date" stroke="#475569" tick={{ fontSize: 11 }} tickMargin={10} axisLine={false} tickLine={false} />
                <YAxis stroke="#475569" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="ciro" stroke="#38bdf8" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCiro)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 28 }}>
          <h2 style={{ marginBottom: 24, fontWeight: 700, fontSize: '1.1rem' }}>Kategori Dağılımı</h2>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={s.pie_data} cx="50%" cy="45%" innerRadius={65} outerRadius={95} paddingAngle={4} dataKey="value" nameKey="kategori" stroke="none">
                  {s.pie_data.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => `${Number(v).toFixed(0)} ₺`} contentStyle={{ background: '#0a0c10', border: '1px solid #333', borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: '0.8rem', paddingTop: 16 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 24 }}>
        <h2 style={{ marginBottom: 20, fontWeight: 700, fontSize: '1.1rem' }}>Son 5 Satış</h2>
        <div style={{ display: 'grid', gap: 10 }}>
          {s.son_satislar.map((sale: any, i: number) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(0,0,0,0.2)', borderRadius: 12 }}>
              <div>
                <span style={{ fontWeight: 600 }}>{sale.ad}</span>
                <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.85rem' }}>x{sale.adet}</span>
              </div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <span style={{ padding: '4px 10px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600, background: sale.odeme_tipi === 'Nakit' ? 'rgba(16,185,129,0.1)' : sale.odeme_tipi === 'Veresiye' ? 'rgba(239,68,68,0.1)' : 'rgba(129,140,248,0.1)', color: sale.odeme_tipi === 'Nakit' ? 'var(--success)' : sale.odeme_tipi === 'Veresiye' ? 'var(--danger)' : '#818cf8' }}>
                  {sale.odeme_tipi}
                </span>
                <span style={{ fontWeight: 700 }}>{sale.toplam_tutar.toFixed(0)} ₺</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
