import React from 'react';
import { MapPin, Calendar, Users, ArrowLeft, ArrowRight, Activity, Cpu, Navigation, Shield } from 'lucide-react';
import VenueMap from '../components/map/VenueMap';

export default function EventOverview({ event, onJoinEvent, onBackToDiscovery }) {
  if (!event) return null;

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 p-6 sm:p-8 space-y-8 max-w-6xl mx-auto animate-fade-in">
      {/* Back Button */}
      <button
        onClick={onBackToDiscovery}
        className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Event Discovery
      </button>

      {/* Hero Banner Container */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/10 relative shadow-2xl">
        <div className="h-64 sm:h-80 relative overflow-hidden">
          <img
            src={event.image_url}
            alt={event.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/60 to-transparent" />

          {/* Top Category Badge */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-purple-600 text-white text-xs font-extrabold uppercase shadow-lg">
              {event.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold backdrop-blur-md">
              Status: {event.status}
            </span>
          </div>

          {/* Banner Title Details */}
          <div className="absolute bottom-6 left-6 right-6 space-y-2">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">{event.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300 font-semibold">
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-purple-400" /> {event.date}</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-purple-400" /> {event.location}</span>
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-purple-400" /> Max Capacity: {event.total_capacity.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="p-6 bg-slate-900/90 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">Live Venue Grid Monitoring</span>
              <span className="text-sm font-bold text-emerald-400">Spatial Telemetry Ready</span>
            </div>
          </div>

          <button
            onClick={() => onJoinEvent(event)}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-3 shadow-xl shadow-purple-600/30 transition-all hover:scale-105 cursor-pointer"
          >
            <span>Enter Live Event Experience</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid: Details & Venue Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: Description & Highlights */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
            <h3 className="text-lg font-bold text-white">About the Event</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {event.description}
            </p>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-4">
            <h3 className="text-lg font-bold text-white">Smart Crowd Features</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-1">
                <span className="font-bold text-purple-400 block">Spatial Machine Learning</span>
                <span className="text-slate-400">Identifies crowd accumulation in real time.</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-1">
                <span className="font-bold text-emerald-400 block">Smart Queue Balancing</span>
                <span className="text-slate-400">Compares queue times across all food courts.</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-1">
                <span className="font-bold text-amber-400 block">Safe Corridor Routing</span>
                <span className="text-slate-400">Calculates walking paths avoiding bottlenecks.</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-1">
                <span className="font-bold text-rose-400 block">Emergency Safety Alerts</span>
                <span className="text-slate-400">Instant push warnings for high-risk zones.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Venue Layout Preview */}
        <div className="glass-panel rounded-3xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Venue Map Layout</h3>
            <p className="text-xs text-slate-400 mb-4">Interactive GIS Venue Grid</p>
            <div className="h-64 rounded-2xl overflow-hidden border border-white/10">
              <VenueMap snapshot={null} />
            </div>
          </div>

          <button
            onClick={() => onJoinEvent(event)}
            className="w-full py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
          >
            <span>Launch Live Companion</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
