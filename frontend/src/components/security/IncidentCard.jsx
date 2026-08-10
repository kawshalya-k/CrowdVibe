import React from 'react';
import { ShieldAlert, AlertTriangle, ArrowRight, Activity } from 'lucide-react';

export default function IncidentCard({ zone, densityPct, anomaly, response, severity = 'CRITICAL' }) {
  return (
    <div className="glass-card rounded-2xl p-4 border border-red-500/30 bg-red-950/20">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse" />
          <h4 className="text-sm font-extrabold text-red-200 uppercase tracking-wide">{zone}</h4>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-500/30 text-red-300 border border-red-400/30">
          INCIDENT ACTIVE
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 my-3">
        <div className="p-2 rounded-xl bg-black/40 border border-white/5">
          <span className="text-[10px] text-slate-400 block">Crowd Density</span>
          <span className="text-lg font-extrabold text-red-400">{densityPct}%</span>
        </div>
        <div className="p-2 rounded-xl bg-black/40 border border-white/5">
          <span className="text-[10px] text-slate-400 block">Anomaly Detected</span>
          <span className="text-xs font-bold text-amber-400 mt-1 block">{anomaly || 'Spike >30% in 30s'}</span>
        </div>
      </div>

      <div className="pt-2 border-t border-white/10">
        <span className="text-[10px] font-bold text-slate-400 block uppercase mb-1">Recommended Security Response</span>
        <p className="text-xs font-semibold text-slate-200">{response || 'Redirect attendees to North Exit corridor'}</p>
      </div>
    </div>
  );
}
