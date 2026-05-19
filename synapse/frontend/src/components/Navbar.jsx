import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import ThemePicker from './ThemePicker';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: '⚡' },
  { path: '/notes',     label: 'My Notes',  icon: '📝' },
  { path: '/reminders', label: 'Reminders', icon: '🔔' },
];

export default function Navbar() {
  const location         = useLocation();
  const navigate         = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-6"
         style={{
           background: 'var(--surface)',
           borderBottom: '1px solid var(--border)',
           boxShadow: 'var(--soft-shadow)',
           transition: 'background 0.3s ease, border-color 0.3s ease',
         }}>

      {/* Logo */}
      <Link to="/dashboard" className="flex items-center gap-2 mr-8 flex-shrink-0">
        <span className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-sm"
              style={{background:'var(--primary)', color:'var(--primary-text)', boxShadow:'var(--glow-sm)'}}>
          S
        </span>
        <span className="font-bold text-lg" style={{color: 'var(--text)'}}>Synapse</span>
      </Link>

      {/* Nav links */}
      <div className="flex items-center gap-1 flex-1">
        {NAV_ITEMS.map((item) => {
          const active = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 flex items-center gap-1.5"
              style={active
                ? { background:'var(--active-bg)', color:'var(--active-text)', border:'1px solid var(--active-border)' }
                : { color:'var(--text-muted)', border:'1px solid transparent' }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background='var(--surface-hover)'; e.currentTarget.style.color='var(--text)'; } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background=''; e.currentTarget.style.color='var(--text-muted)'; } }}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Right — theme picker + user */}
      <div className="flex items-center gap-3">
        <ThemePicker />

        <div className="text-right hidden sm:block">
          <p className="text-sm font-semibold" style={{color:'var(--text)'}}>{user?.displayName}</p>
          <p className="text-xs" style={{color:'var(--text-faint)'}}>{user?.email}</p>
        </div>
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
             style={{background:'var(--primary)', color:'var(--primary-text)', boxShadow:'var(--glow-sm)'}}>
          {user?.displayName?.[0]?.toUpperCase() || '?'}
        </div>
        <button onClick={handleLogout} className="btn-ghost hover:text-red-500" title="Logout">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
