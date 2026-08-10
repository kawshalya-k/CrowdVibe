import React, { useState } from 'react';
import { Sliders, Play, RotateCcw, AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function DemoPanel({ activeScenario, onTriggerScenario }) {
  const [isOpen, setIsOpen] = useState(true);

  const handleTrigger = (scenarioKey) => {
    if (onTriggerScenario) {
      onTriggerScenario(scenarioKey);
    }
  };

  const scenarios = [
    { id: 'NORMAL', label: 'Normal Event', icon: CheckCircle2, color: 'hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400' },
    { id: 'BUILDUP', label: 'Crowd Buildup', icon: Play, color: 'hover:border-amber-500/50 hover:bg-amber-500/10 text-amber-400' },
    { id: 'CONGESTION', label: 'Stage Congestion', icon: AlertTriangle, color: 'hover:border-orange-500/50 hover:bg-orange-500/10 text-orange-400' },
    { id: 'EMERGENCY', label: 'Emergency Scenario', icon: ShieldAlert, color: 'hover:border-red-500/50 hover:bg-red-500/10 text-red-400' },
  ];

  return (
    <div className="fixed bottom-4 right-4 z-[9999]">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="glass-panel-accent px-4 py-2.5 rounded-full flex items-center gap-2 text-xs font-semibold text-indigo-300 shadow-2xl hover:scale-105 transition-all border border-indigo-500/40"
        >
          <Sliders className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span>Demo Control Panel</span>
          <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-[10px] font-bold uppercase tracking-wide border border-indigo-400/30">
            {activeScenario || 'NORMAL'}
          </span>
        </button>
      ) : (
        <div className="glass-panel rounded-2xl border border-indigo-500/30 p-4 shadow-2xl w-80 backdrop-blur-xl bg-slate-950/95 animate-fade-in">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Demo Control Panel (Judges)
              </h4>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white text-xs px-2 py-0.5 rounded hover:bg-white/10"
            >
              Minimize
            </button>
          </div>

          <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
            Trigger real-time crowd scenarios to demonstrate DBSCAN spatial clustering, risk scoring & safety recommendations.
          </p>

          <div className="space-y-2 mb-3">
            {scenarios.map((sc) => {
              const IconComp = sc.icon;
              const isActive = activeScenario === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => handleTrigger(sc.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center justify-between cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 font-bold ring-1 ring-indigo-400/50'
                      : `bg-slate-900/60 border-white/10 text-slate-300 ${sc.color}`
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <IconComp className="w-4 h-4 shrink-0" />
                    <span>{sc.label}</span>
                  </div>
                  {isActive && (
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-ping" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => handleTrigger('RESET')}
            className="w-full py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            Reset Simulation
          </button>
        </div>
      )}
    </div>
  );
}
