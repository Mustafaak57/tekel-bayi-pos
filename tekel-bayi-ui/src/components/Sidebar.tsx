import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Store, Package, LogOut, Users, History, Receipt, ScrollText, X } from 'lucide-react';

interface SidebarProps {
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ onLogout, isOpen, onClose }: SidebarProps) {
  const links = [
    { to: "/", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/satis", icon: Store, label: "Hızlı Satış (POS)" },
    { to: "/veresiye", icon: Users, label: "Veresiye Defteri" },
    { to: "/stok", icon: Package, label: "Stok Yönetimi" },
    { to: "/gecmis", icon: History, label: "Satış Geçmişi" },
    { to: "/giderler", icon: Receipt, label: "Gider Takibi" },
    { to: "/loglar", icon: ScrollText, label: "İşlem Logları" },
  ];

  return (
    <>
      {isOpen && <div className="mobile-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">T</div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Tekel Bayi</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Yönetim Paneli v2</p>
          </div>
          <button className="hamburger-btn" onClick={onClose} style={{ display: isOpen ? 'flex' : 'none' }}>
            <X size={18} />
          </button>
        </div>

        <nav className="nav-menu">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <l.icon size={18} />
              <span>{l.label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
          <button onClick={() => { onLogout(); onClose(); }} className="nav-link" style={{ width: '100%', color: 'var(--text-muted)' }}>
            <LogOut size={18} />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </aside>
    </>
  );
}
