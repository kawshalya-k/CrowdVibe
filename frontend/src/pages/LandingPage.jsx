import React from 'react';
import { Shield, Cpu, Navigation, Activity, ArrowRight, LayoutDashboard } from 'lucide-react';

export default function LandingPage({ onExploreEvents, onOrganizerAccess }) {
  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col justify-between relative overflow-hidden">
      {/* Animated ambient orbs */}
      <div className="glow-orb-violet w-[700px] h-[700px] top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      <div className="glow-orb-cyan w-[450px] h-[450px] bottom-16 right-0" />
      <div className="glow-orb-violet w-[300px] h-[300px] bottom-0 left-0 opacity-40" />

      {/* Nav */}
      <nav className="glass-panel sticky top-0 z-50 px-4 md:px-8 py-3.5 md:py-4 border-b border-white/10 flex items-center justify-between select-none"
           style={{ animation: 'pageEnter 0.4s ease both' }}>
        <div className="flex items-center gap-2 md:gap-3">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl md:rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30 transition-transform hover:scale-110 shrink-0">
            <Activity className="w-4 h-4 md:w-5 md:h-5 text-white" />
          </div>
          <span className="hidden sm:inline-block text-lg md:text-xl font-extrabold text-white tracking-tight">
            Crowd<span className="text-purple-400">Vibe</span>
          </span>
        </div>

        <div className="flex items-center gap-2 md:gap-3 text-xs font-semibold">
          <button
            onClick={onOrganizerAccess}
            className="px-3 py-2 md:px-4 md:py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white transition-all flex items-center gap-1.5 md:gap-2 hover:-translate-y-0.5"
            title="Organizer Portal"
          >
            <LayoutDashboard className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="hidden sm:inline">Organizer Portal</span>
            <span className="inline sm:hidden">Organizer</span>
          </button>
          <button
            onClick={onExploreEvents}
            className="px-3 py-2 md:px-4 md:py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all flex items-center gap-1.5 md:gap-2 hover:-translate-y-0.5 hover:shadow-purple-500/40 cursor-pointer"
            title="Browse Events"
          >
            <span className="hidden sm:inline">Browse Events</span>
            <span className="inline sm:hidden">Browse</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-20 flex flex-col items-center text-center relative z-10 space-y-8">

        {/* Badge */}
        <div className="hero-title inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
          AI-Powered Crowd Intelligence
        </div>

        <h1 className="hero-title text-5xl sm:text-7xl font-extrabold text-white tracking-tight leading-none">
          Smarter Crowds.<br />
          <span className="bg-gradient-to-r from-purple-400 via-cyan-300 to-purple-500 bg-clip-text text-transparent">
            Safer Events.
          </span>
        </h1>

        <p className="hero-subtitle max-w-2xl text-slate-400 text-base sm:text-lg leading-relaxed">
          Transforming crowd management from reactive monitoring into proactive intelligence.
          Spatial clustering predicts bottleneck risks, optimizes queue wait times, and provides smart safety routing in real time.
        </p>

        {/* CTAs */}
        <div className="hero-cta flex flex-col sm:flex-row items-center gap-4 w-full justify-center max-w-md pt-2">
          <button
            onClick={onExploreEvents}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-sm flex items-center justify-center gap-3 shadow-xl shadow-purple-600/30 transition-all hover:scale-105 hover:shadow-purple-500/50 cursor-pointer"
          >
            <span>Explore Events</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            onClick={onOrganizerAccess}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-panel hover:bg-slate-800/90 border border-white/10 hover:border-purple-500/30 text-slate-200 hover:text-white font-extrabold text-sm flex items-center justify-center gap-3 transition-all cursor-pointer"
          >
            <LayoutDashboard className="w-5 h-5 text-purple-400" />
            <span>Organizer Suite</span>
          </button>
        </div>

        {/* Feature Cards — stagger children */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left pt-12 stagger-children">
          <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-3 cursor-default">
            <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 w-fit">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Spatial Intelligence</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Unsupervised machine learning groups attendee coordinates to identify and predict dangerous density accumulation before it occurs.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-3 cursor-default">
            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 w-fit">
              <Navigation className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Smart Safe Routing</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Provides attendees with real-time walking routes bypassing high-density zones, leading them to clear food courts and fast exits.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-3 cursor-default">
            <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 w-fit">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Incident Response</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Detects density anomalies, generates radial risk scores (0–100), and instantly calculates emergency evacuation corridors.
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-6 w-full pt-4 stagger-children">
          {[
            { value: '450+', label: 'Live Telemetry Nodes', color: 'text-purple-400' },
            { value: '<1s',  label: 'Real-Time Update Latency', color: 'text-cyan-400' },
            { value: '99%',  label: 'Cluster Detection Accuracy', color: 'text-emerald-400' },
          ].map(({ value, label, color }) => (
            <div key={label} className="glass-card rounded-2xl p-5 text-center border border-white/10">
              <div className={`text-3xl font-extrabold ${color}`}>{value}</div>
              <div className="text-xs text-slate-400 mt-1">{label}</div>
            </div>
          ))}
        </div>

      </main>

      {/* Footer */}
      <footer className="glass-panel border-t border-white/10 px-8 py-5 text-xs text-slate-500 flex justify-between items-center">
        <span>© 2026 CrowdVibe. All rights reserved.</span>
        <span className="text-slate-600">Smarter Crowds. Safer Events.</span>
      </footer>
    </div>
  );
}
