import React from 'react';
import * as Icons from 'lucide-react';

export default function KPICard({ title, value, subtitle, icon, trend, color = 'indigo' }) {
  const IconComponent = Icons[icon] || Icons.Activity;

  const colorStyles = {
    indigo: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    red: 'text-red-400 bg-red-500/10 border-red-500/20',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  };

  const styleClass = colorStyles[color] || colorStyles.indigo;

  return (
    <div className="glass-card rounded-xl p-4 flex flex-col justify-between relative overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</span>
        <div className={`p-2 rounded-lg border ${styleClass}`}>
          <IconComponent className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-1">
        <div className="text-2xl font-bold text-slate-100 tracking-tight">{value}</div>
        {subtitle && <div className="text-xs text-slate-400 mt-1">{subtitle}</div>}
      </div>

      {trend && (
        <div className="mt-2 pt-2 border-t border-white/5 flex items-center gap-1 text-xs">
          <span className={trend.type === 'up' ? 'text-emerald-400' : 'text-amber-400'}>
            {trend.value}
          </span>
          <span className="text-slate-500">{trend.label}</span>
        </div>
      )}
    </div>
  );
}
