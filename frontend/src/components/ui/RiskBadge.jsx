import React from 'react';

export default function RiskBadge({ level = 'LOW', size = 'md' }) {
  const styles = {
    LOW: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    MEDIUM: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    HIGH: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    CRITICAL: 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-semibold',
    lg: 'px-3 py-1.5 text-sm font-bold',
  };

  const currentStyle = styles[level?.toUpperCase()] || styles.LOW;
  const currentSize = sizes[size] || sizes.md;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${currentStyle} ${currentSize}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${
        level === 'CRITICAL' ? 'bg-red-400' :
        level === 'HIGH' ? 'bg-orange-400' :
        level === 'MEDIUM' ? 'bg-amber-400' : 'bg-emerald-400'
      }`} />
      {level}
    </span>
  );
}
