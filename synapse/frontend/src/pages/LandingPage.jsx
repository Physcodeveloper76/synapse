import React from 'react';
import { Link } from 'react-router-dom';
import ThemePicker from '../components/ThemePicker';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: 'var(--bg)' }}>
      
      {/* ── Floating theme picker (top-right) ───────────── */}
      <div className="absolute top-6 right-6 z-50">
        <ThemePicker />
      </div>

      {/* ── Ambient Background Decor ───────────────────── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full blur-[120px]"
             style={{ background: 'var(--primary-surface)', opacity: 0.8 }} />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full blur-[100px]"
             style={{ background: 'var(--group-surface)', opacity: 0.6 }} />
      </div>

      {/* ── Navigation (Minimal) ───────────────────────── */}
      <nav className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-lg"
               style={{ background: 'var(--primary)', color: 'var(--primary-text)' }}>
            S
          </div>
          <span className="font-bold text-xl" style={{ color: 'var(--text)' }}>Synapse</span>
        </div>
        <div className="flex items-center gap-4 hidden sm:flex pr-16">
          <Link to="/login" className="font-semibold text-sm transition-colors hover:opacity-80" style={{ color: 'var(--text)' }}>
            Log in
          </Link>
          <Link to="/login" className="px-5 py-2.5 rounded-xl font-bold text-sm transition-transform hover:scale-105 active:scale-95 shadow-md"
                style={{ background: 'var(--primary)', color: 'var(--primary-text)' }}>
            Get Started
          </Link>
        </div>
      </nav>

      {/* ── Hero Section ───────────────────────────────── */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-center px-6 text-center mt-12 mb-20">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8 text-xs font-bold uppercase tracking-wider"
             style={{ background: 'var(--surface-alt)', color: 'var(--primary)', border: '1px solid var(--border)' }}>
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--primary)' }} />
          Synapse v2.0 is live
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black max-w-4xl tracking-tight leading-[1.1] mb-6" style={{ color: 'var(--text)' }}>
          Your mind, <br className="hidden md:block" />
          <span className="relative inline-block mt-2">
            <span className="relative z-10" style={{ color: 'var(--primary)' }}>perfectly synced.</span>
            <span className="absolute bottom-1 left-0 w-full h-4 opacity-30 -z-10" style={{ background: 'var(--primary)' }}></span>
          </span>
        </h1>
        
        <p className="text-lg md:text-xl max-w-2xl mb-10 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Collaborative notes, smart reminders, and dynamic workspaces. 
          Everything you need to orchestrate your personal and team productivity in one beautiful place.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <Link to="/login" className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-lg transition-transform hover:-translate-y-1 shadow-lg"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}>
            Start for free
          </Link>
          <a href="#features" className="w-full sm:w-auto px-8 py-4 rounded-2xl font-bold text-lg transition-colors"
             style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' }}>
            Explore features
          </a>
        </div>
      </main>

      {/* ── Features Grid ─────────────────────────────── */}
      <section id="features" className="relative z-10 w-full max-w-7xl mx-auto px-6 py-24 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="p-8 rounded-3xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--soft-shadow)' }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-sm"
                 style={{ background: 'var(--primary-surface)', color: 'var(--primary)' }}>
              📝
            </div>
            <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--text)' }}>Rich Notes</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Capture ideas instantly. Organize with energy tags, pin favorites, and track full version history.
            </p>
          </div>

          <div className="p-8 rounded-3xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--soft-shadow)' }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-sm"
                 style={{ background: 'var(--reminder-surface)', color: 'var(--reminder)' }}>
              🔔
            </div>
            <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--text)' }}>Smart Reminders</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Never miss a beat. Set recurring schedules, snooze tasks, and get real-time notifications.
            </p>
          </div>

          <div className="p-8 rounded-3xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--soft-shadow)' }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-sm"
                 style={{ background: 'var(--group-surface)', color: 'var(--group)' }}>
              👥
            </div>
            <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--text)' }}>Team Workspaces</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Collaborate effortlessly. Share notes with groups and track changes with live activity feeds.
            </p>
          </div>

        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="relative z-10 text-center py-8 border-t" style={{ borderColor: 'var(--border)', color: 'var(--text-faint)' }}>
        <p className="text-sm font-medium">© {new Date().getFullYear()} Synapse. Personal & Collaborative Productivity.</p>
      </footer>
    </div>
  );
}
