import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import ThemePicker from '../components/ThemePicker';

export default function LoginPage() {
  const navigate   = useNavigate();
  const { login, register, isLoading, error, clearError } = useAuthStore();
  const [mode, setMode]       = useState('login'); // 'login' | 'register'
  const [form, setForm]       = useState({ email: '', password: '', displayName: '' });
  const [showPass, setShowPass] = useState(false);

  const set = (field) => (e) => {
    clearError();
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register({ email: form.email, password: form.password, displayName: form.displayName });
      }
      navigate('/dashboard');
    } catch {
      // error state already set in store
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
         style={{background:'var(--bg)'}}>

      {/* ── Floating theme picker (top-right) ───────────── */}
      <div className="fixed top-4 right-4 z-50">
        <ThemePicker />
      </div>

      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[100px]"
             style={{background:'var(--primary-surface)'}} />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[120px]"
             style={{background:'var(--group-surface)', opacity:0.6}} />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl items-center justify-center mb-4"
               style={{background:'var(--primary)', boxShadow:'var(--glow)'}}>
            <span className="font-black text-2xl" style={{color: 'var(--primary-text)'}}>S</span>
          </div>
          <h1 className="text-3xl font-black" style={{color:'var(--text)'}}>Synapse</h1>
          <p className="text-sm mt-1" style={{color:'var(--text-muted)'}}>Collaborative notes &amp; smart reminders</p>
        </div>

        {/* Card */}
        <div className="glass p-8">
          {/* Mode toggle */}
          <div className="flex rounded-xl p-1 mb-6" style={{background:'var(--surface-hover)'}}>
            {['login', 'register'].map((m) => (
              <button
                key={m}
                className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-150"
                style={mode === m
                  ? {background:'var(--primary)', color:'var(--primary-text)', boxShadow:'var(--glow-sm)'}
                  : {color:'var(--text-muted)'}}
                onClick={() => { setMode(m); clearError(); }}
              >
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form id="auth-form" onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="label" htmlFor="display-name">Display Name</label>
                <input id="display-name" className="input" type="text"
                       placeholder="Your name" value={form.displayName}
                       onChange={set('displayName')} required={mode === 'register'} />
              </div>
            )}

            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" className="input" type="email"
                     placeholder="you@example.com" value={form.email}
                     onChange={set('email')} required />
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <input id="password"
                       className="input pr-10"
                       type={showPass ? 'text' : 'password'}
                       placeholder={mode === 'register' ? 'At least 8 characters' : '••••••••'}
                       value={form.password}
                       onChange={set('password')}
                       required
                       minLength={mode === 'register' ? 8 : undefined} />
                <button type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                        onClick={() => setShowPass((v) => !v)}>
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl px-4 py-3" style={{background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)'}}>
                <p className="text-sm" style={{color:'#ef4444'}}>{error}</p>
              </div>
            )}

            <button id="auth-submit" type="submit"
                    className="btn-primary w-full justify-center py-3 text-base"
                    disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center gap-2 justify-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : (
                mode === 'login' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs mt-6" style={{color:'var(--text-faint)'}}>
          Synapse — Personal &amp; collaborative productivity
        </p>
      </div>
    </div>
  );
}
