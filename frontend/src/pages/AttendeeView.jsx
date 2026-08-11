import React, { useState } from 'react';
import { useEvents } from '../context/EventContext';
import { Navigation, ShieldAlert, ArrowLeft, Map, Compass, Trophy } from 'lucide-react';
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

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'food', label: '🍔 Food' },
  { id: 'restroom', label: '🚻 Restrooms' },
  { id: 'stage', label: '🎶 Stages' },
  { id: 'merch', label: '🛍️ Merch' },
  { id: 'exit', label: '🚪 Exits' },
  { id: 'medical', label: '🏥 Medical' },
];

export default function AttendeeView({ snapshot, onBackToDiscovery }) {
  const { selectedEvent } = useEvents();
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [activeRoute, setActiveRoute] = useState(null);
  const [activeTab, setActiveTab] = useState('map'); // 'map' | 'explore' | 'rewards'
  const [exploreFilter, setExploreFilter] = useState('all');

  const isEmergency = snapshot?.scenario === 'EMERGENCY' || (snapshot?.risk_score >= 80);

  const handleSelectDestination = (destId) => {
    setSelectedDestination(destId);
    const route = calculateSmartRoute({ x: 50, y: 85 }, destId, isEmergency);
    setActiveRoute(route);
    setActiveTab('map');
  };

  const handleEmergencyRoute = () => {
    const route = calculateSmartRoute({ x: 50, y: 85 }, 'north_exit', true);
    setActiveRoute(route);
    setSelectedDestination('north_exit');
    setActiveTab('map');
  };

  const filteredDestinations = DESTINATIONS.filter(dest => {
    if (exploreFilter === 'all') return true;
    return dest.type === exploreFilter;
  });

  return (
    <main className="h-full w-full bg-[#080c16] text-slate-100 flex flex-col p-4 md:p-6 overflow-hidden page-transition">
      {/* Sub-Header */}
      <header className="glass-panel px-4 py-3 rounded-2xl border border-white/10 flex items-center justify-between shrink-0 mb-4 select-none">
        <button
          onClick={onBackToDiscovery}
          className="p-1.5 rounded-lg bg-slate-900 border border-white/10 text-slate-400 hover:text-white hover:-translate-x-0.5 text-xs flex items-center gap-1 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Events</span>
        </button>

        <div className="text-center">
          <h2 className="text-xs font-extrabold text-white truncate max-w-[180px] md:max-w-md">
            {selectedEvent?.name || 'Festival Companion'}
          </h2>
          <span className="text-[10px] text-slate-400 block">{selectedEvent?.location || 'Live Event'}</span>
        </div>

        <div className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live
        </div>
      </header>

      {/* Main Grid Content */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5 overflow-hidden min-h-0">
        
        {/* ── MAP CONTAINER ── */}
        <div className={`relative h-full flex flex-col min-h-[350px] md:min-h-0 ${
          activeTab === 'map' ? 'flex col-span-1 md:col-span-7' : 'hidden md:flex md:col-span-7'
        }`}>
          {/* Floating overlays on map */}
          {!isEmergency && (
            <div className="absolute top-3 left-3 z-[1000] glass-panel px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-1.5 text-[10px] select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold text-slate-200">Venue Status: Optimal</span>
            </div>
          )}

          {isEmergency && (
            <div className="absolute top-3 left-3 right-3 z-[1000] rounded-xl p-3 bg-red-950/95 border border-red-500/60 shadow-2xl space-y-2 max-w-md mx-auto select-none">
              <div className="flex items-center gap-1.5 text-red-400 font-extrabold text-[10px] uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 shrink-0 animate-pulse" />
                <span>SAFETY EMERGENCY ALERT</span>
              </div>
              <p className="text-[10px] font-bold text-white leading-relaxed">
                High crowd density detected near Main Stage. Follow the green route to the nearest exit.
              </p>
              <button
                onClick={handleEmergencyRoute}
                className="w-full py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold flex items-center justify-center gap-1.5 shadow-lg transition-all"
              >
                <Navigation className="w-3.5 h-3.5" />
                Start Emergency Route
              </button>
            </div>
          )}

          {/* Map canvas */}
          <div className="flex-1 rounded-2xl overflow-hidden border border-white/10 relative">
            <VenueMap snapshot={snapshot} activeRoute={activeRoute} initialShowLabels={false} initialShowLegend={false} />
          </div>
        </div>

        {/* ── SIDEBAR CONTAINER ── */}
        <div className={`flex-col h-full overflow-hidden min-h-0 ${
          activeTab !== 'map' ? 'flex col-span-1 md:col-span-5' : 'hidden md:flex md:col-span-5'
        }`}>
          
          {/* Mobile View Sidebar Content (Tab-switched) */}
          <div className="md:hidden flex-1 flex flex-col overflow-hidden min-h-0">
            {activeTab === 'explore' && (
              <div className="flex-1 flex flex-col overflow-hidden min-h-0 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0">
                  Select Destination
                </h3>
                
                {/* Category Filter Bar */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none select-none shrink-0">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setExploreFilter(cat.id)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap transition-all border ${
                        exploreFilter === cat.id
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                          : 'bg-slate-900 text-slate-400 border-white/5 hover:text-slate-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Destinations List */}
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {filteredDestinations.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-xs">
                      No facilities found.
                    </div>
                  ) : (
                    filteredDestinations.map(dest => {
                      const isActive = selectedDestination === dest.id;
                      const isCongested = dest.queue.includes('wait') && parseInt(dest.queue) > 10;
                      return (
                        <div
                          key={dest.id}
                          style={{
                            background: isActive ? dest.activeBg : 'rgba(17, 24, 39, 0.6)',
                            borderColor: isActive ? dest.activeBorder : 'rgba(255,255,255,0.06)',
                          }}
                          className="p-3.5 rounded-xl border flex items-center justify-between transition-all duration-200"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{dest.emoji}</span>
                            <div>
                              <h4 className="font-bold text-xs text-white" style={{ color: isActive ? dest.activeBorder : undefined }}>
                                {dest.name}
                              </h4>
                              <span className={`text-[10px] font-semibold mt-0.5 inline-block ${
                                isCongested ? 'text-amber-400' : 'text-slate-400'
                              }`}>
                                Queue: {dest.queue}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleSelectDestination(dest.id)}
                            className={`p-2 rounded-xl flex items-center justify-center transition-all ${
                              isActive
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'bg-slate-900 border border-white/10 text-slate-400 hover:text-white'
                            }`}
                            title="Navigate"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {activeTab === 'rewards' && (
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                <SmartRecommendation onSelectDestination={handleSelectDestination} />
                <GamificationBar />
              </div>
            )}
          </div>

          {/* Desktop View Sidebar Content (Stacked, independently scrollable) */}
          <div className="hidden md:flex flex-col flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
            {/* Destination Selector */}
            <div className="glass-card rounded-2xl p-4 border border-white/10 space-y-3 shrink-0">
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

            {/* AI Queue Optimizer Card */}
            <SmartRecommendation onSelectDestination={handleSelectDestination} />

            {/* Gamification Bar */}
            <GamificationBar />
          </div>

        </div>

      </div>

      {/* Bottom Tab Navigation Bar (Mobile only) */}
      <nav className="md:hidden glass-panel border border-white/10 rounded-2xl py-3 px-4 flex items-center justify-around z-30 bg-slate-950/90 backdrop-blur-md shrink-0 mt-4 select-none">
        <button
          onClick={() => setActiveTab('map')}
          className={`flex flex-col items-center gap-1.5 text-[10px] font-bold tracking-wider transition-all select-none ${
            activeTab === 'map' ? 'text-indigo-400 scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Map className="w-5 h-5" />
          <span>Map</span>
        </button>
        <button
          onClick={() => setActiveTab('explore')}
          className={`flex flex-col items-center gap-1.5 text-[10px] font-bold tracking-wider transition-all select-none ${
            activeTab === 'explore' ? 'text-indigo-400 scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>Explore</span>
        </button>
        <button
          onClick={() => setActiveTab('rewards')}
          className={`flex flex-col items-center gap-1.5 text-[10px] font-bold tracking-wider transition-all select-none ${
            activeTab === 'rewards' ? 'text-indigo-400 scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Trophy className="w-5 h-5" />
          <span>Rewards</span>
        </button>
      </nav>
    </main>
  );
}
