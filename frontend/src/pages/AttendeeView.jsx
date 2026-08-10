import React, { useState } from 'react';
import { useEvents } from '../context/EventContext';
import { Navigation, ShieldAlert, ArrowLeft } from 'lucide-react';
import VenueMap from '../components/map/VenueMap';
import SmartRecommendation from '../components/attendee/SmartRecommendation';
import GamificationBar from '../components/attendee/GamificationBar';
import { calculateSmartRoute } from '../data/venue';

// ── Destination options with facility-type-matched colors ──────
const DESTINATIONS = [
  {
    id: 'food_b',
    name: 'Food Court B',
    queue: '6 min wait',
    emoji: '🍔',
    type: 'food',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.12)',
    border: 'rgba(245,158,11,0.4)',
    activeBg: 'rgba(245,158,11,0.22)',
    activeBorder: '#fbbf24',
  },
  {
    id: 'food_a',
    name: 'Food Court A',
    queue: '18 min wait',
    emoji: '🍔',
    type: 'food',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.25)',
    activeBg: 'rgba(245,158,11,0.22)',
    activeBorder: '#fbbf24',
  },
  {
    id: 'restroom_l',
    name: 'West Restrooms',
    queue: 'Clear',
    emoji: '🚻',
    type: 'restroom',
    color: '#0ea5e9',
    bg: 'rgba(14,165,233,0.1)',
    border: 'rgba(14,165,233,0.3)',
    activeBg: 'rgba(14,165,233,0.22)',
    activeBorder: '#38bdf8',
  },
  {
    id: 'restroom_r',
    name: 'East Restrooms',
    queue: 'Clear',
    emoji: '🚻',
    type: 'restroom',
    color: '#0ea5e9',
    bg: 'rgba(14,165,233,0.08)',
    border: 'rgba(14,165,233,0.25)',
    activeBg: 'rgba(14,165,233,0.22)',
    activeBorder: '#38bdf8',
  },
  {
    id: 'medical',
    name: 'Medical Center',
    queue: 'Priority',
    emoji: '🏥',
    type: 'medical',
    color: '#f43f5e',
    bg: 'rgba(244,63,94,0.1)',
    border: 'rgba(244,63,94,0.3)',
    activeBg: 'rgba(244,63,94,0.22)',
    activeBorder: '#fb7185',
  },
  {
    id: 'north_exit',
    name: 'North Exit',
    queue: 'Clear',
    emoji: '🚪',
    type: 'exit',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.1)',
    border: 'rgba(16,185,129,0.3)',
    activeBg: 'rgba(16,185,129,0.22)',
    activeBorder: '#34d399',
  },
  {
    id: 'main_stage',
    name: 'Main Stage',
    queue: 'Dense',
    emoji: '🎶',
    type: 'stage',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.1)',
    border: 'rgba(139,92,246,0.3)',
    activeBg: 'rgba(139,92,246,0.22)',
    activeBorder: '#a78bfa',
  },
  {
    id: 'merch',
    name: 'Merch Booth',
    queue: '4 min wait',
    emoji: '🛍️',
    type: 'merch',
    color: '#a855f7',
    bg: 'rgba(168,85,247,0.1)',
    border: 'rgba(168,85,247,0.3)',
    activeBg: 'rgba(168,85,247,0.22)',
    activeBorder: '#c084fc',
  },
];

export default function AttendeeView({ snapshot, onBackToDiscovery }) {
  const { selectedEvent } = useEvents();
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [activeRoute, setActiveRoute] = useState(null);

  const isEmergency = snapshot?.scenario === 'EMERGENCY' || (snapshot?.risk_score >= 80);

  const handleSelectDestination = (destId) => {
    setSelectedDestination(destId);
    const route = calculateSmartRoute({ x: 50, y: 85 }, destId, isEmergency);
    setActiveRoute(route);
  };

  const handleEmergencyRoute = () => {
    const route = calculateSmartRoute({ x: 50, y: 85 }, 'north_exit', true);
    setActiveRoute(route);
    setSelectedDestination('north_exit');
  };

  return (
    <main className="min-h-screen bg-[#080c16] text-slate-100 flex justify-center py-6 px-4 page-transition">
      {/* Mobile/Tablet Frame */}
      <div className="w-full max-w-5xl bg-[#0b1120] min-h-[85vh] flex flex-col border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative">

        {/* Sub-Header */}
        <header className="glass-panel px-4 py-3 border-b border-white/10 flex items-center justify-between">
          <button
            onClick={onBackToDiscovery}
            className="p-1.5 rounded-lg bg-slate-900 border border-white/10 text-slate-400 hover:text-white hover:-translate-x-0.5 text-xs flex items-center gap-1 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Events</span>
          </button>

          <div className="text-center">
            <h2 className="text-xs font-extrabold text-white truncate max-w-[180px]">
              {selectedEvent?.name || 'Festival Companion'}
            </h2>
            <span className="text-[10px] text-slate-400 block">{selectedEvent?.location || 'Live Event'}</span>
          </div>

          <div className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            
            {/* Left side: Alert & Map */}
            <div className="md:col-span-7 space-y-4 flex flex-col">
              {/* Emergency Alert */}
              {isEmergency ? (
                <div className="rounded-2xl p-4 bg-red-950/90 border border-red-500/60 shadow-2xl space-y-3 page-transition">
                  <div className="flex items-center gap-2 text-red-400 font-extrabold text-xs uppercase tracking-wider">
                    <ShieldAlert className="w-5 h-5 shrink-0 animate-pulse" />
                    <span>SAFETY EMERGENCY ALERT</span>
                  </div>
                  <p className="text-xs font-bold text-white leading-relaxed">
                    High crowd density detected near Main Stage. Risk level CRITICAL.
                    Follow the green route to the nearest exit immediately.
                  </p>
                  <div className="p-2.5 rounded-xl bg-black/40 border border-red-500/40 text-xs text-red-200">
                    <span className="font-extrabold text-emerald-400">AI Recommendation:</span> Use North Exit — fastest clear corridor.
                  </div>
                  <button
                    onClick={handleEmergencyRoute}
                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Navigation className="w-4 h-4" />
                    Start Emergency Route
                  </button>
                </div>
              ) : (
                <div className="glass-card rounded-2xl p-3.5 border border-white/10 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-semibold text-slate-200">Venue Status: Optimal</span>
                  </div>
                  <span className="text-slate-400 text-[11px]">Updated live</span>
                </div>
              )}

              {/* Map */}
              <div className="h-[380px] md:h-[480px] rounded-2xl overflow-hidden glass-panel border border-white/10 relative">
                <VenueMap snapshot={snapshot} activeRoute={activeRoute} initialShowLabels={false} initialShowLegend={false} />
              </div>
            </div>

            {/* Right side: Actions & Rewards */}
            <div className="md:col-span-5 space-y-4">
              {/* Destination Selector */}
              <div className="glass-card rounded-2xl p-4 border border-white/10 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Navigate To — Select Destination
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {DESTINATIONS.map((dest) => {
                    const isActive = selectedDestination === dest.id;
                    return (
                      <button
                        key={dest.id}
                        onClick={() => handleSelectDestination(dest.id)}
                        style={{
                          background: isActive ? dest.activeBg : dest.bg,
                          borderColor: isActive ? dest.activeBorder : dest.border,
                          color: isActive ? '#fff' : '#cbd5e1',
                          transform: isActive ? 'translateY(-2px) scale(1.02)' : 'none',
                          boxShadow: isActive ? `0 4px 16px ${dest.color}30` : 'none',
                        }}
                        className="p-2.5 rounded-xl border text-left transition-all duration-200 cursor-pointer"
                      >
                        <div className="font-bold text-[11px] flex items-center gap-1">
                          <span>{dest.emoji}</span>
                          <span style={{ color: isActive ? dest.activeBorder : dest.color }}>{dest.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{dest.queue}</div>
                        {isActive && (
                          <div className="mt-1.5 text-[10px] font-bold flex items-center gap-1" style={{ color: dest.activeBorder }}>
                            <Navigation className="w-3 h-3" />
                            Route active
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* AI Recommendation */}
              <SmartRecommendation onSelectDestination={handleSelectDestination} />

              {/* Gamification */}
              <GamificationBar />
            </div>

          </div>
        </div>

      </div>
    </main>
  );
}
