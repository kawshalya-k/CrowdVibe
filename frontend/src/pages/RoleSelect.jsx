import React from 'react';
import { User, LayoutDashboard, Shield, Sparkles, Activity, ArrowRight } from 'lucide-react';

export default function RoleSelect({ onSelectRole }) {
  const roles = [
    {
      id: 'organizer',
      title: 'Organizer Command Center',
      description: 'Full real-time event telemetry, DBSCAN spatial heatmaps, predictive AI analytics, and automated staff deployment.',
      icon: LayoutDashboard,
      color: 'from-indigo-500/20 to-purple-500/20 border-indigo-500/40 text-indigo-400',
      badge: 'Control Center',
      btn: 'bg-indigo-600 hover:bg-indigo-500',
    },
    {
      id: 'attendee',
      title: 'Attendee Companion App',
      description: 'Mobile-first experience with smart queue predictions, AI safe routing, low-density recommendations, and reward points.',
      icon: User,
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/40 text-emerald-400',
      badge: 'Mobile Optimized',
      btn: 'bg-emerald-600 hover:bg-emerald-500',
    },
    {
      id: 'security',
      title: 'Security Operations Console',
      description: 'High-contrast tactical view focused on risk scoring, movement anomalies, critical zone alerts, and evacuation routes.',
      icon: Shield,
      color: 'from-red-500/20 to-orange-500/20 border-red-500/40 text-red-400',
      badge: 'Tactical Console',
      btn: 'bg-red-600 hover:bg-red-500',
    },
  ];

  return (
    <div className="min-h-screen bg-[#070b14] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Header */}
      <div className="text-center max-w-2xl mb-12 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-4">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-spin-slow" />
          <span>HackElite 3.0 Round 02 MVP</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Crowd<span className="text-indigo-400">Vibe</span>
        </h1>
        <p className="text-slate-400 text-base leading-relaxed">
          AI-powered real-time crowd management & event optimization platform. Select your role to experience the live interactive prototype.
        </p>
      </div>

      {/* Role Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full relative z-10">
        {roles.map((role) => {
          const IconComp = role.icon;
          return (
            <div
              key={role.id}
              onClick={() => onSelectRole(role.id)}
              className="glass-panel rounded-3xl p-6 border border-white/10 hover:border-indigo-500/50 hover:bg-slate-900/80 transition-all duration-300 cursor-pointer flex flex-col justify-between group relative overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${role.color} rounded-full blur-2xl opacity-40 group-hover:opacity-70 transition-all`} />

              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-2xl bg-slate-900 border border-white/10 ${role.color.split(' ')[2]}`}>
                    <IconComp className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
                    {role.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors">
                  {role.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">
                  {role.description}
                </p>
              </div>

              <button
                className={`w-full py-3 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${role.btn}`}
              >
                Launch Experience <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer info */}
      <div className="mt-12 text-center text-xs text-slate-500 relative z-10 flex items-center gap-4">
        <span>FastAPI + DBSCAN AI Engine</span>
        <span>•</span>
        <span>React + Leaflet + Recharts</span>
        <span>•</span>
        <span>WebSocket Real-Time Pipeline</span>
      </div>
    </div>
  );
}
