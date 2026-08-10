import React from 'react';

export default function RiskMeter({ score = 42, status = 'MODERATE' }) {
  const getMeterColor = (s) => {
    if (s >= 85) return 'text-red-500 stroke-red-500';
    if (s >= 65) return 'text-orange-500 stroke-orange-500';
    if (s >= 40) return 'text-amber-500 stroke-amber-500';
    return 'text-emerald-500 stroke-emerald-500';
  };

  const getStatusLabel = (s) => {
    if (s >= 85) return { label: 'CRITICAL', color: 'text-red-400 bg-red-500/20 border-red-500/40' };
    if (s >= 65) return { label: 'HIGH RISK', color: 'text-orange-400 bg-orange-500/20 border-orange-500/40' };
    if (s >= 40) return { label: 'MODERATE', color: 'text-amber-400 bg-amber-500/20 border-amber-500/40' };
    return { label: 'OPTIMAL / SAFE', color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40' };
  };

  const statusInfo = getStatusLabel(score);
  const strokeDash = `${(score / 100) * 283} 283`;

  return (
    <div className="glass-card rounded-2xl p-5 border border-white/10 flex flex-col items-center justify-center text-center">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Overall Venue Risk Index</h4>

      <div className="relative w-36 h-36 flex items-center justify-center my-2">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            className="stroke-slate-800"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            className={`transition-all duration-700 ease-out ${getMeterColor(score)}`}
            strokeWidth="8"
            strokeDasharray={strokeDash}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        <div className="absolute flex flex-col items-center">
          <span className="text-4xl font-extrabold text-white tracking-tight">{score}</span>
          <span className="text-[10px] text-slate-400 font-semibold uppercase">/ 100</span>
        </div>
      </div>

      <div className={`mt-2 px-3 py-1 rounded-full text-xs font-extrabold border ${statusInfo.color}`}>
        {statusInfo.label}
      </div>
    </div>
  );
}
