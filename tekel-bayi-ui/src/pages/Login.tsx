import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../api';

export default function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const handleKeyClick = (key: string) => {
    if (error) setError(false);
    if (pin.length < 4) setPin(prev => prev + key);
  };

  const handleBackspace = () => { setPin(prev => prev.slice(0, -1)); setError(false); };

  const handleLogin = async () => {
    if (pin.length !== 4) return;
    try {
      const data = await api.post('/login', { pin });
      if (data.success) { onLogin(data.token); navigate('/'); }
      else { setError(true); setPin(''); }
    } catch { setError(true); setPin(''); }
  };

  return (
    <div className="auth-container">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-panel auth-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
          <div className="brand-icon" style={{ width: 60, height: 60, fontSize: 28 }}>
            <Lock size={28} color="#fff" />
          </div>
        </div>
        <h1 className="page-title text-gradient" style={{ textAlign: 'center', fontSize: '2rem' }}>Tekel Yönetim</h1>
        <p className="page-desc" style={{ textAlign: 'center' }}>4 haneli PIN girin</p>

        <motion.div animate={error ? { x: [-10, 10, -10, 10, 0] } : {}} className="pin-display">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={`pin-dot ${i < pin.length ? 'filled' : ''}`} />
          ))}
        </motion.div>

        {error && <div style={{ color: 'var(--danger)', marginBottom: 12, fontSize: '0.9rem' }}>Hatali PIN. Tekrar deneyin.</div>}

        <div className="keypad">
          {[1,2,3,4,5,6,7,8,9].map(n => (
            <button key={n} onClick={() => handleKeyClick(n.toString())} className="key-btn">{n}</button>
          ))}
          <button onClick={handleBackspace} className="key-btn" style={{ fontSize: '0.9rem' }}>Sil</button>
          <button onClick={() => handleKeyClick('0')} className="key-btn">0</button>
          <button onClick={handleLogin} className="key-btn" style={{ background: 'var(--accent-primary)', color: '#000', fontSize: '0.9rem' }}>Gir</button>
        </div>
      </motion.div>
    </div>
  );
}
