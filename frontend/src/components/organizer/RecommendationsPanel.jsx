import React from 'react';
import { Lightbulb, CheckCircle2, ArrowRight } from 'lucide-react';

export default function RecommendationsPanel({ recommendations = [] }) {
  const defaultRecs = [
    { rec_id: '1', action: 'Redirect attendees to Zone B', priority: 'HIGH', reason: 'Prevent bottleneck near Stage' },
    { rec_id: '2', action: 'Open Gate 4 Emergency Exit', priority: 'MEDIUM', reason: 'Alleviate exit queue' },
    { rec_id: '3', action: 'Increase staff near Main Stage', priority: 'HIGH', reason: 'Density surge detected' },
    { rec_id: '4', action: 'Update digital signage for Food Court B', priority: 'LOW', reason: 'Balance queue times' },
  ];

  const items = recommendations.length > 0 ? recommendations : defaultRecs;

  const priorityColors = {
    URGENT: 'bg-red-500/10 text-red-400 border-red-500/30',
    HIGH: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    MEDIUM: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    LOW: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-white/10">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
          <Lightbulb className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">Actionable Recommendations</h3>
          <p className="text-xs text-slate-400">Optimized venue interventions</p>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((rec) => (
          <div key={rec.rec_id} className="p-3 rounded-xl bg-slate-900/60 border border-white/5 flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${priorityColors[rec.priority] || priorityColors.LOW}`}>
                  {rec.priority}
                </span>
                <span className="text-[11px] text-slate-400">{rec.zone || 'Venue-wide'}</span>
              </div>
              <p className="text-xs font-semibold text-slate-100">{rec.action}</p>
              {rec.reason && <p className="text-[11px] text-slate-400 mt-0.5">{rec.reason}</p>}
            </div>

            <button className="px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 text-xs font-semibold shrink-0 transition-all">
              Execute
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
