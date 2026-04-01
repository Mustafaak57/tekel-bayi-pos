import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import NotificationCenter from './components/NotificationCenter';
import AssistantRobot from './components/AssistantRobot';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Stok from './pages/Stok';
import Satis from './pages/Satis';
import Veresiye from './pages/Veresiye';
import SatisGecmisi from './pages/SatisGecmisi';
import Giderler from './pages/Giderler';
import Loglar from './pages/Loglar';
import { Menu } from 'lucide-react';

const ProtectedRoute = ({ children, ok }: { children: React.ReactNode, ok: boolean }) => {
  if (!ok) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  useEffect(() => { setSidebarOpen(false); }, [location]);

  const handleLogin = (t: string) => setToken(t);
  const handleLogout = () => setToken(null);

  if (!token && location.pathname === '/login') {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      {token && <Sidebar onLogout={handleLogout} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />}

      <main className="main-content">
        {token && (
          <header className="topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <button className="hamburger-btn" onClick={() => setSidebarOpen(true)}>
                <Menu size={20} />
              </button>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>Hoşgeldiniz, Yönetici</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Tekel Merkezi Yönetim Paneli</div>
              </div>
            </div>
            <NotificationCenter />
          </header>
        )}

        <div className="page-container">
          <Routes>
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/" element={<ProtectedRoute ok={!!token}><Dashboard /></ProtectedRoute>} />
            <Route path="/satis" element={<ProtectedRoute ok={!!token}><Satis /></ProtectedRoute>} />
            <Route path="/veresiye" element={<ProtectedRoute ok={!!token}><Veresiye /></ProtectedRoute>} />
            <Route path="/stok" element={<ProtectedRoute ok={!!token}><Stok /></ProtectedRoute>} />
            <Route path="/gecmis" element={<ProtectedRoute ok={!!token}><SatisGecmisi /></ProtectedRoute>} />
            <Route path="/giderler" element={<ProtectedRoute ok={!!token}><Giderler /></ProtectedRoute>} />
            <Route path="/loglar" element={<ProtectedRoute ok={!!token}><Loglar /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      {token && <AssistantRobot />}
    </div>
  );
}
