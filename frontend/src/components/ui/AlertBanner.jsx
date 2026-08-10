import React from 'react';
import { AlertTriangle, ShieldAlert, Info, ArrowRight } from 'lucide-react';

export default function AlertBanner({ alert, onActionClick }) {
  if (!alert || !alert.is_active) return null;

  const severityConfig = {
    CRITICAL: {
      bg: 'bg-red-950/80 border-red-500/60 text-red-200',
      icon: ShieldAlert,
      iconColor: 'text-red-400',
      btn: 'bg-red-600 hover:bg-red-500 text-white',
    },
    HIGH: {
      bg: 'bg-orange-950/80 border-orange-500/60 text-orange-200',
      icon: AlertTriangle,
      iconColor: 'text-orange-400',
      btn: 'bg-orange-600 hover:bg-orange-500 text-white',
    },
    WARNING: {
      bg: 'bg-amber-950/80 border-amber-500/60 text-amber-200',
      icon: AlertTriangle,
      iconColor: 'text-amber-400',
      btn: 'bg-amber-600 hover:bg-amber-500 text-white',
    },
    INFO: {
      bg: 'bg-indigo-950/60 border-indigo-500/40 text-indigo-200',
      icon: Info,
      iconColor: 'text-indigo-400',
      btn: 'bg-indigo-600 hover:bg-indigo-500 text-white',
    },
  };

  const config = severityConfig[alert.severity] || severityConfig.INFO;
  const IconComponent = config.icon;

  return (
    <div className={`rounded-xl border p-4 backdrop-blur-md shadow-lg ${config.bg} animate-fade-in`}>
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-black/20 shrink-0 mt-0.5">
          <IconComponent className={`w-5 h-5 ${config.iconColor}`} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-black/30">
              {alert.severity} ALERT
            </span>
            <span className="text-xs text-slate-400">• {alert.zone}</span>
          </div>
          <p className="text-sm font-semibold text-white leading-snug">{alert.message}</p>
          {alert.recommendation && (
            <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5 font-medium">
              <span className="text-emerald-400 font-bold">Action:</span> {alert.recommendation}
            </p>
          )}
        </div>

        {onActionClick && (
          <button
            onClick={() => onActionClick(alert)}
            className={`shrink-0 text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1 transition-all ${config.btn}`}
          >
            Route Safety <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
