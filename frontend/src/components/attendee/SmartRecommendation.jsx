import React from 'react';
import { Sparkles, Clock, Navigation, CheckCircle2 } from 'lucide-react';

export default function SmartRecommendation({ onSelectDestination }) {
  return (
    <div className="glass-panel-accent rounded-2xl p-4 border border-indigo-500/30">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300">
          <Sparkles className="w-4 h-4 animate-spin-slow" />
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Smart Recommendation</span>
          <h4 className="text-xs font-bold text-slate-100">AI Queue Optimizer</h4>
        </div>
      </div>

      {/* Comparison Cards */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5 opacity-70">
          <span className="text-[10px] text-slate-400 block">Food Court A</span>
          <span className="text-sm font-bold text-amber-400">18-min queue</span>
          <span className="text-[10px] text-slate-500 block mt-0.5">High Congestion</span>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 relative overflow-hidden">
          <div className="absolute top-1 right-1 px-1.5 py-0.2 bg-emerald-500 text-slate-950 font-extrabold text-[9px] rounded">
            AI PICK
          </div>
          <span className="text-[10px] text-emerald-300 block font-semibold">Food Court B</span>
          <span className="text-sm font-bold text-emerald-400">6-min queue</span>
          <span className="text-[10px] text-emerald-400/80 block mt-0.5">Low Congestion</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-300 pt-2 border-t border-white/10 mb-3">
        <span className="flex items-center gap-1"><Navigation className="w-3 h-3 text-indigo-400" /> Walk: 2 mins (140m)</span>
        <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-emerald-400" /> Total Est: 8 mins</span>
      </div>

      <button
        onClick={() => onSelectDestination && onSelectDestination('food_b')}
        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
      >
        <Navigation className="w-3.5 h-3.5" />
        Navigate to Food Court B
      </button>
    </div>
  );
}
