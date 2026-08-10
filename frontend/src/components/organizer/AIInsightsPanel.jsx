import React from 'react';
import { Cpu, TrendingUp, Zap, Clock } from 'lucide-react';

export default function AIInsightsPanel({ snapshot }) {
  const defaultInsights = [
    "Main Stage density increased 22% in the last 5 minutes.",
    "Food Court B has 65% lower queue congestion than Food Court A.",
    "Zone C is predicted to become high-risk within 8 minutes.",
  ];

  let insights = defaultInsights;
  if (snapshot && snapshot.scenario === 'EMERGENCY') {
    insights = [
      "CRITICAL: Main Stage capacity breached (94%). Bottleneck forming at Gate 2.",
      "North Exit corridor is clear (12% density) — ideal redirection route.",
      "Est. dispersal time: 14 mins if rerouted via North Gate.",
    ];
  } else if (snapshot && snapshot.scenario === 'CONGESTION') {
    insights = [
      "Main Stage density is 78% (HIGH). Surge detected from Central Courtyard.",
      "Food Court A queue reached 18 mins. Recommend digital sign diversion to Food Court B (6 min queue).",
      "Medical center ingress path remains 100% unobstructed.",
    ];
  }

  return (
    <div className="glass-card rounded-2xl p-5 border border-indigo-500/20">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
          <Cpu className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">AI Crowd Intelligence</h3>
          <p className="text-xs text-slate-400">Real-time predictive insights engine</p>
        </div>
      </div>

      <div className="space-y-3">
        {insights.map((text, idx) => (
          <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-white/5 flex items-start gap-3">
            <Zap className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-200 leading-relaxed font-medium">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
