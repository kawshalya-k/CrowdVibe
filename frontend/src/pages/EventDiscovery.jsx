import React, { useState } from 'react';
import { useEvents } from '../context/EventContext';
import { Search, MapPin, Calendar, Users, Activity, ArrowRight, X } from 'lucide-react';

export default function EventDiscovery({ onSelectEvent, onBackToLanding }) {
  const { events } = useEvents();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Music', 'Sports', 'Conference', 'Exhibition'];

  // Complete real-time multi-field search logic
  const filteredEvents = events.filter((evt) => {
    const query = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !query ||
      evt.name.toLowerCase().includes(query) ||
      evt.location.toLowerCase().includes(query) ||
      evt.category.toLowerCase().includes(query) ||
      evt.date.toLowerCase().includes(query) ||
      evt.description.toLowerCase().includes(query);

    const matchesCategory =
      activeCategory === 'All' || evt.category.toLowerCase() === activeCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const getStatusBadge = (crowdStatus) => {
    switch (crowdStatus?.toLowerCase()) {
      case 'high':
      case 'critical':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'moderate':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      default:
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 p-6 sm:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <button
            onClick={onBackToLanding}
            className="text-xs text-slate-400 hover:text-white mb-2 block transition-colors cursor-pointer"
          >
            &larr; Back to Home
          </button>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Discover Events</h1>
          <p className="text-xs text-slate-400 mt-1">Explore active festivals & venues monitored by CrowdVibe</p>
        </div>

        {/* Real-Time Multi-Field Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search event name, location, or date..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-purple-500 transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-3 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              activeCategory === cat
                ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-600/30'
                : 'bg-slate-900/80 border-white/10 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search Results Summary */}
      {searchTerm && (
        <div className="text-xs text-slate-400">
          Showing {filteredEvents.length} results for <span className="text-purple-300 font-bold">"{searchTerm}"</span>
        </div>
      )}

      {/* Empty Search State */}
      {filteredEvents.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-white/10 space-y-4 max-w-md mx-auto my-12">
          <Search className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Events Found</h3>
          <p className="text-xs text-slate-400">
            No events match your current search query "{searchTerm}". Try searching another keyword or clearing filters.
          </p>
          <button
            onClick={() => { setSearchTerm(''); setActiveCategory('All'); }}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all"
          >
            Clear Search & Filters
          </button>
        </div>
      ) : (
        /* Events Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((evt) => (
            <div
              key={evt.event_id}
              className="glass-card rounded-3xl overflow-hidden border border-white/10 hover:border-purple-500/50 hover:bg-slate-900/90 transition-all duration-300 flex flex-col justify-between group shadow-xl"
            >
              {/* Event Banner Image */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={evt.image_url}
                  alt={evt.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090d1a] via-transparent to-transparent" />

                {/* Category & Status Pills */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-white/10 text-[10px] font-extrabold uppercase text-slate-200 backdrop-blur-md">
                    {evt.category}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold uppercase backdrop-blur-md flex items-center gap-1 ${getStatusBadge(evt.crowd_status)}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    {evt.crowd_status} Crowd
                  </span>
                </div>
              </div>

              {/* Event Info */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-purple-300 transition-colors">
                    {evt.name}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                    {evt.description}
                  </p>

                  <div className="space-y-2 text-xs text-slate-300 font-medium">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Calendar className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span>{evt.date}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span className="truncate">{evt.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <Users className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span>{evt.attendee_count.toLocaleString()} Attendees</span>
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <button
                  onClick={() => onSelectEvent(evt)}
                  className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
                >
                  <span>View Event Details</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
