import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  UploadCloud,
  History,
  MessageSquare,
  User,
  Settings,
  LogOut,
  Activity,
  Bell,
  Shield,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { Button } from '../ui';
import { ThemeToggle } from '../ui/ThemeToggle';
import './AppShell.css';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/reports', label: 'My Reports', icon: FileText },
  { to: '/reports/upload', label: 'Upload Report', icon: UploadCloud },
  { to: '/history', label: 'Trends & History', icon: History },
  { to: '/assistant', label: 'AI Assistant', icon: MessageSquare },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/pricing', label: 'Plans & Billing', icon: Activity },
  { to: '/settings', label: 'Settings & Privacy', icon: Settings },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="nl-shell">
      <div
        className={`nl-backdrop ${mobileOpen ? 'nl-backdrop--open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />
      <aside className={`nl-sidebar ${mobileOpen ? 'nl-sidebar--open' : ''}`}>
        <div className="nl-sidebar__brand" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Activity size={24} color="var(--color-primary)" />
            <span>nidanLens_AI</span>
          </div>
          <button
            type="button"
            className="nl-mobile-menu-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="nl-sidebar__nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/reports'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `nl-nav-item ${isActive ? 'nl-nav-item--active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `nl-nav-item ${isActive ? 'nl-nav-item--active' : ''}`
              }
            >
              <Shield size={18} />
              <span>Admin Console</span>
            </NavLink>
          )}
        </nav>

        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
          <Button variant="ghost" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign out</span>
          </Button>
        </div>
      </aside>

      <div className="nl-shell__main">
        <header className="nl-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="nl-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <span className="nl-topbar__notice" style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
              Educational health intelligence — not a medical diagnosis tool
            </span>
          </div>
          <div className="nl-topbar__right">
            <ThemeToggle />
            <button
              aria-label="Notifications"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-text-secondary)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Bell size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '9999px',
                  background: 'var(--color-primary-light)',
                  color: 'var(--color-primary-dark)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span>{user?.name || 'User'}</span>
            </div>
          </div>
        </header>

        <main className="nl-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
