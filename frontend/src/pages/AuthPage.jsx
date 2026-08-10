import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, Mail, ArrowRight, AlertCircle, Eye, EyeOff, ChevronLeft, User } from 'lucide-react';

export default function AuthPage({ onBackToLanding }) {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('organizer');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Password strength meter
  const getPasswordStrength = (pw) => {
    if (!pw) return { level: 0, label: '', color: '' };
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Za-z]/.test(pw) && /[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const map = [
      { level: 1, label: 'Too short',  color: '#f43f5e' },
      { level: 2, label: 'Weak',       color: '#f97316' },
      { level: 3, label: 'Good',       color: '#f59e0b' },
      { level: 4, label: 'Strong',     color: '#10b981' },
    ];
    return map[score - 1] || { level: 0, label: '', color: '' };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    // Simulate slight delay for UX
    await new Promise(r => setTimeout(r, 450));

    try {
      if (isLogin) {
        login(email, password, role, name);
      } else {
        if (!name.trim()) {
          setErrorMsg('Full name is required for registration.');
          setIsLoading(false);
          return;
        }
        register(email, password, role, name);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    }
    setIsLoading(false);
  };

  const switchTab = (toLogin) => {
    setIsLogin(toLogin);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient background */}
      <div className="glow-orb-violet w-[600px] h-[600px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-60" />
      <div className="glow-orb-cyan w-[300px] h-[300px] bottom-10 right-0 opacity-40" />

      {/* Back button */}
      {onBackToLanding && (
        <button
          onClick={onBackToLanding}
          className="absolute top-6 left-6 text-xs text-slate-400 hover:text-white transition-all flex items-center gap-1.5 hover:-translate-x-1 group"
        >
          <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          Back to Home
        </button>
      )}

      {/* Card */}
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 border border-white/10 shadow-2xl relative z-10 page-scale-up space-y-6">

        {/* Logo Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center mx-auto shadow-xl shadow-purple-500/30 transition-transform hover:scale-110">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Crowd<span className="text-purple-400">Vibe</span>
          </h1>
          <p className="text-xs text-slate-400">
            {isLogin ? 'Sign in to access your dashboard' : 'Create an account to get started'}
          </p>
        </div>

        {/* Toggle Tabs */}
        <div className="relative flex p-1 rounded-xl bg-slate-900/80 border border-white/10 text-xs font-semibold overflow-hidden">
          {/* Sliding pill indicator */}
          <div
            className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg bg-purple-600 shadow-md transition-all duration-300 ease-in-out"
            style={{ left: isLogin ? '4px' : 'calc(50%)' }}
          />
          <button
            type="button"
            onClick={() => switchTab(true)}
            className={`flex-1 relative z-10 py-2 rounded-lg transition-colors duration-200 ${isLogin ? 'text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchTab(false)}
            className={`flex-1 relative z-10 py-2 rounded-lg transition-colors duration-200 ${!isLogin ? 'text-white' : 'text-slate-400 hover:text-white'}`}
          >
            Register
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2 page-transition">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 stagger-children">

          {/* Name field (register only) */}
          <div
            style={{
              overflow: 'hidden',
              maxHeight: isLogin ? '0' : '80px',
              opacity: isLogin ? 0 : 1,
              transition: 'max-height 0.35s cubic-bezier(0.22,1,0.36,1), opacity 0.3s ease',
            }}
          >
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLogin}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:border-purple-500 focus:ring-0"
                placeholder="Your full name"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:border-purple-500"
                placeholder="you@domain.com"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:border-purple-500"
                placeholder="Min 6 chars, letters & numbers"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password Strength Meter */}
            {password.length > 0 && (
              <div className="mt-2 space-y-1 page-transition">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map(i => (
                    <div
                      key={i}
                      className="h-1 flex-1 rounded-full transition-all duration-300"
                      style={{
                        background: i <= strength.level ? strength.color : 'rgba(255,255,255,0.1)',
                      }}
                    />
                  ))}
                </div>
                {strength.label && (
                  <span className="text-[10px] font-semibold" style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Role Selector */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Account Role</label>
            <div className="flex gap-2">
              {[
                { value: 'organizer', label: '🏟️ Organizer' },
                { value: 'attendee',  label: '🎟️ Attendee' },
              ].map(r => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    role === r.value
                      ? 'bg-purple-600/30 border-purple-500 text-purple-200 shadow-sm shadow-purple-500/20'
                      : 'bg-slate-900/60 border-white/10 text-slate-400 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold text-xs flex items-center justify-center gap-2.5 shadow-lg shadow-purple-600/30 transition-all hover:-translate-y-0.5 hover:shadow-purple-500/40 cursor-pointer mt-2"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Authenticating…</span>
              </>
            ) : (
              <>
                <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Switch link */}
        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => switchTab(!isLogin)}
            className="text-xs text-slate-500 hover:text-purple-300 transition-colors"
          >
            {isLogin ? "Don't have an account? Register now" : 'Already registered? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
