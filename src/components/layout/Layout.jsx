import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../api/client';
import { LayoutDashboard, FileText, Users, CreditCard, LogOut, ChevronRight, Shield } from 'lucide-react';
import './Layout.css';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/invoices', icon: FileText, label: 'Invoices' },
  { to: '/vendors', icon: Users, label: 'Vendors' },
  { to: '/checks', icon: CreditCard, label: 'Checks' },
  { to: '/admin', icon: Shield, label: 'Users', adminOnly: true },
];

export default function Layout() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (hasRole('ADMIN')) {
      authApi.pendingCount().then(({ data }) => setPendingCount(data.count)).catch(() => {});
      // Poll every 30 seconds
      const interval = setInterval(() => {
        authApi.pendingCount().then(({ data }) => setPendingCount(data.count)).catch(() => {});
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand"><CreditCard size={22} /><span>CheckPrint</span></div>
        <nav className="sidebar-nav">
          {NAV.filter(item => !item.adminOnly || hasRole('ADMIN')).map(({ to, icon: Icon, label, adminOnly }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} />
              <span>{label}</span>
              {adminOnly && pendingCount > 0 && (
                <span style={{
                  background: 'var(--accent-red)', color: '#fff', fontSize: '0.68rem',
                  fontWeight: 700, padding: '1px 6px', borderRadius: 10, marginLeft: 'auto',
                  minWidth: 18, textAlign: 'center', lineHeight: '16px',
                }}>
                  {pendingCount}
                </span>
              )}
              {!(adminOnly && pendingCount > 0) && <ChevronRight size={14} className="sidebar-link-arrow" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{user?.full_name?.charAt(0)?.toUpperCase()}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.full_name}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          <button className="btn btn-ghost sidebar-logout" onClick={() => { logout(); navigate('/login'); }}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <main className="main-content"><Outlet /></main>
    </div>
  );
}
