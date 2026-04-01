import { useState, useEffect } from 'react';
import { api } from '../api';
import { motion } from 'framer-motion';
import { DollarSign } from 'lucide-react';

export default function SatisGecmisi() {
  const [sales, setSales] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [period, setPeriod] = useState('today');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchSales(); }, [period]);

  const fetchSales = () => {
    setLoading(true);
    api.get(`/sales/history?period=${period}`).then(data => { setSales(data.sales); setTotal(data.total); }).catch(console.error).finally(() => setLoading(false));
  };

  const periodLabels: Record<string, string> = { today: 'Bugün', week: 'Bu Hafta', month: 'Bu Ay', all: 'Tümü' };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="page-header" style={{ marginBottom: 32 }}>
        <div>
          <h1 className="page-title text-gradient">Satış Geçmişi</h1>
          <p className="page-desc">Tüm satış kayıtlarınızı tarih bazlı inceleyin</p>
        </div>
        <div className="glass-panel" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <DollarSign color="var(--success)" size={20} />
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{periodLabels[period]} Ciro</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{total.toFixed(0)} ₺</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {Object.entries(periodLabels).map(([k, v]) => (
          <button key={k} className={`cat-pill ${period === k ? 'active' : ''}`} onClick={() => setPeriod(k)}>{v}</button>
        ))}
      </div>

      {loading ? <div className="skeleton" style={{ height: 400 }} /> : (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 700 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.3)' }}>
                  <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Fiş No</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Ürün</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Adet</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Tutar</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Ödeme</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Müşteri</th>
                  <th style={{ padding: '14px 20px', fontWeight: 600, fontSize: '0.85rem' }}>Tarih</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s, _i) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')} onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: '12px 20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{s.fis_no}</td>
                    <td style={{ padding: '12px 20px', fontWeight: 600 }}>{s.urun_adi}</td>
                    <td style={{ padding: '12px 20px' }}>{s.adet}</td>
                    <td style={{ padding: '12px 20px', fontWeight: 700 }}>{s.toplam_tutar.toFixed(0)} ₺</td>
                    <td style={{ padding: '12px 20px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 600,
                        background: s.odeme_tipi === 'Nakit' ? 'rgba(16,185,129,0.1)' : s.odeme_tipi === 'Veresiye' ? 'rgba(239,68,68,0.1)' : 'rgba(129,140,248,0.1)',
                        color: s.odeme_tipi === 'Nakit' ? 'var(--success)' : s.odeme_tipi === 'Veresiye' ? 'var(--danger)' : '#818cf8' }}>
                        {s.odeme_tipi}
                      </span>
                    </td>
                    <td style={{ padding: '12px 20px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{s.musteri_adi || '-'}</td>
                    <td style={{ padding: '12px 20px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{s.created_at}</td>
                  </tr>
                ))}
                {sales.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>Bu dönemde satış kaydı bulunamadı</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
