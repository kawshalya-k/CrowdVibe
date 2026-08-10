import React, { useState, useEffect } from 'react';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import KPICard from '../components/ui/KPICard';
import VenueMap from '../components/map/VenueMap';
import DensityChart from '../components/charts/DensityChart';
import ZoneUtilization from '../components/charts/ZoneUtilization';
import AIInsightsPanel from '../components/organizer/AIInsightsPanel';
import RecommendationsPanel from '../components/organizer/RecommendationsPanel';
import AlertBanner from '../components/ui/AlertBanner';
import RiskBadge from '../components/ui/RiskBadge';
import RiskMeter from '../components/security/RiskMeter';
import IncidentCard from '../components/security/IncidentCard';
import { fetchAnalytics } from '../services/api';
import { LayoutDashboard, BarChart2, Shield, Calendar, Plus, ChevronDown, Radio, Activity, AlertOctagon, CheckCircle2, Play, Pause, Search, Lock, ShieldCheck, Terminal } from 'lucide-react';

export default function OrganizerDashboard({ snapshot, wsStatus }) {
  const { events, selectedEvent, setSelectedEvent, createEvent, updateEventStatus } = useEvents();
  const { auditLogs } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // overview | analytics | security | manage
  const [analytics, setAnalytics] = useState(null);
  const [manageSearch, setManageSearch] = useState('');

  // New Event Form State
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newEventName, setNewEventName] = useState('');
  const [newEventCategory, setNewEventCategory] = useState('Music');
  const [newEventLocation, setNewEventLocation] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newEventCapacity, setNewEventCapacity] = useState('3000');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventImage, setNewEventImage] = useState('');

  useEffect(() => {
    fetchAnalytics().then((data) => {
      if (data) setAnalytics(data);
    });
  }, [snapshot]);

  const activeAlert = snapshot?.alerts?.find((a) => a.severity === 'CRITICAL' || a.severity === 'HIGH') || snapshot?.alerts?.[0];
  const isEmergency = snapshot?.scenario === 'EMERGENCY' || (snapshot?.risk_score >= 80);
  const riskScore = snapshot?.risk_score || 42;

  const emergencyRoute = isEmergency
    ? [
        [20, 50],
        [35, 80],
        [5, 50],
      ]
    : null;

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const created = createEvent({
      name: newEventName,
      category: newEventCategory,
      location: newEventLocation,
      date: newEventDate,
      total_capacity: newEventCapacity,
      description: newEventDesc,
      image_url: newEventImage,
    });
    setSelectedEvent(created);
    setShowCreateForm(false);
    // Reset form
    setNewEventName('');
    setNewEventLocation('');
    setNewEventDate('');
    setNewEventDesc('');
  };

  const filteredManagedEvents = events.filter((ev) => {
    const q = manageSearch.toLowerCase().trim();
    return !q || ev.name.toLowerCase().includes(q) || ev.location.toLowerCase().includes(q) || ev.category.toLowerCase().includes(q);
  });

  return (
    <main className="p-6 space-y-6 max-w-[1800px] w-full mx-auto">
      {/* Sub-Header: Active Event Switcher & Sub-Nav Tabs */}
      <div className="glass-panel rounded-2xl p-4 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Managed Event Selector */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Active Managed Event</span>
            <div className="relative inline-block">
              <select
                value={selectedEvent?.event_id}
                onChange={(e) => {
                  const ev = events.find((item) => item.event_id === e.target.value);
                  if (ev) setSelectedEvent(ev);
                }}
                className="bg-transparent text-base font-extrabold text-white pr-8 py-0.5 focus:outline-none cursor-pointer appearance-none"
              >
                {events.map((ev) => (
                  <option key={ev.event_id} value={ev.event_id} className="bg-slate-900 text-slate-100">
                    {ev.name} ({ev.status})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-0 top-1 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Tab Sub-Navigation */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-white/10 overflow-x-auto w-full md:w-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Live Overview
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" /> Crowd Analytics
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'security'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Shield className="w-3.5 h-3.5" /> Security & Audit Logs
          </button>

          <button
            onClick={() => setActiveTab('manage')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'manage'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Plus className="w-3.5 h-3.5" /> Manage Events
          </button>
        </div>
      </div>

      {/* Active Alert Banner if available */}
      {activeAlert && activeTab === 'overview' && <AlertBanner alert={activeAlert} />}

      {/* TAB 1: LIVE OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-in">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <KPICard
              title="Total Attendees"
              value={snapshot?.total_attendees || 450}
              subtitle="Active Telemetry Nodes"
              icon="Users"
              color="indigo"
            />
            <KPICard
              title="Venue Capacity"
              value={`${Math.round((snapshot?.capacity_used || 0.16) * 100)}%`}
              subtitle={`Max ${selectedEvent?.total_capacity || 3000}`}
              icon="Activity"
              color="emerald"
            />
            <KPICard
              title="Avg Crowd Density"
              value={`${Math.round((snapshot?.average_density || 0.32) * 100)}%`}
              subtitle="Spatial Machine Learning"
              icon="BarChart2"
              color="amber"
            />
            <KPICard
              title="Risk Index"
              value={`${snapshot?.risk_score || 42} / 100`}
              subtitle={snapshot?.risk_score >= 75 ? 'CRITICAL RISK' : 'Optimal operations'}
              icon="ShieldAlert"
              color={snapshot?.risk_score >= 75 ? 'red' : 'purple'}
            />
            <KPICard
              title="Active Clusters"
              value={snapshot?.clusters?.length || 3}
              subtitle="Spatial high-density groups"
              icon="Zap"
              color="indigo"
            />
          </div>

          {/* Main Grid: Heatmap + Insights Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[500px]">
            <div className="lg:col-span-2 glass-panel rounded-3xl p-5 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4 px-1">
                <div>
                  <h2 className="text-lg font-extrabold text-white tracking-wide">
                    Live Heatmap — {selectedEvent?.name}
                  </h2>
                  <p className="text-xs text-slate-400">Spatial Telemetry & Zone Density Overlays</p>
                </div>
                <RiskBadge level={snapshot?.risk_score >= 80 ? 'CRITICAL' : snapshot?.risk_score >= 60 ? 'HIGH' : snapshot?.risk_score >= 40 ? 'MEDIUM' : 'LOW'} />
              </div>

              <div className="flex-1 min-h-[440px]">
                <VenueMap snapshot={snapshot} />
              </div>
            </div>

            <div className="space-y-6 flex flex-col justify-between">
              <AIInsightsPanel snapshot={snapshot} />
              <RecommendationsPanel recommendations={snapshot?.recommendations} />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CROWD ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-3xl p-6 border border-white/10">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">Density Trend Over Time</h3>
              <p className="text-xs text-slate-400 mb-4">Rolling real-time telemetry snapshot</p>
              <DensityChart data={analytics?.density_over_time || snapshot?.density_history} />
            </div>

            <div className="glass-panel rounded-3xl p-6 border border-white/10">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-1">Zone Capacity Utilization</h3>
              <p className="text-xs text-slate-400 mb-4">Current occupancy vs max zone threshold</p>
              <ZoneUtilization data={analytics?.zone_utilization || snapshot?.zones?.map(z => ({ name: z.name, density_pct: Math.round(z.density * 100) }))} />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INTEGRATED SECURITY & APPLICATION AUDIT LOGS */}
      {activeTab === 'security' && (
        <div className="space-y-6 animate-fade-in">
          <div className="glass-panel rounded-2xl p-4 border border-rose-500/30 bg-rose-950/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white uppercase tracking-wider">Application Security & Incident Response Console</h2>
                <p className="text-xs text-rose-300 font-semibold">Priority Incident Triage, Evacuation Routing & System Security Audit Trail</p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs">
              <Radio className="w-3.5 h-3.5 animate-pulse text-rose-400" />
              <span>SECURITY ENGINE ONLINE</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-6">
              <RiskMeter score={riskScore} />

              {/* Security Audit Trail Feed */}
              <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-3">
                <div className="flex items-center gap-2 mb-1">
                  <Terminal className="w-4 h-4 text-purple-400" />
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">System Security Audit Log</h4>
                </div>
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-white/5 text-[11px] space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-purple-300">{log.event}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{log.timestamp}</span>
                      </div>
                      <p className="text-slate-300 leading-tight">{log.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 glass-panel rounded-3xl p-5 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4 px-1">
                <div>
                  <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Tactical Evacuation & Egress Map</h3>
                  <p className="text-xs text-slate-400">Real-time hazard detection & safety corridor routing</p>
                </div>

                {isEmergency && (
                  <span className="px-3 py-1 rounded-full bg-rose-600 text-white font-extrabold text-xs animate-pulse flex items-center gap-1.5 shadow-lg">
                    <AlertOctagon className="w-4 h-4" /> EVACUATION ROUTE ACTIVE
                  </span>
                )}
              </div>

              <div className="flex-1 min-h-[480px]">
                <VenueMap snapshot={snapshot} activeRoute={emergencyRoute} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MANAGE EVENTS */}
      {activeTab === 'manage' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-white">Event Management Suite</h2>
              <p className="text-xs text-slate-400">Create, configure, and publish event telemetry sessions</p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={manageSearch}
                  onChange={(e) => setManageSearch(e.target.value)}
                  placeholder="Search my events..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                />
              </div>

              <button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" /> {showCreateForm ? 'Cancel' : 'Create New Event'}
              </button>
            </div>
          </div>

          {/* New Event Form Modal */}
          {showCreateForm && (
            <div className="glass-panel rounded-3xl p-6 border border-purple-500/40 animate-fade-in space-y-4">
              <h3 className="text-base font-extrabold text-white">Create New Event</h3>
              <form onSubmit={handleCreateSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Event Name</label>
                  <input
                    type="text"
                    required
                    value={newEventName}
                    onChange={(e) => setNewEventName(e.target.value)}
                    placeholder="e.g. Galle Beach Music Gala"
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Category</label>
                  <select
                    value={newEventCategory}
                    onChange={(e) => setNewEventCategory(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  >
                    <option value="Music">Music</option>
                    <option value="Sports">Sports</option>
                    <option value="Conference">Conference</option>
                    <option value="Exhibition">Exhibition</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Location / Venue</label>
                  <input
                    type="text"
                    required
                    value={newEventLocation}
                    onChange={(e) => setNewEventLocation(e.target.value)}
                    placeholder="e.g. Galle Fort Arena, Sri Lanka"
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Date</label>
                  <input
                    type="text"
                    required
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    placeholder="e.g. Nov 15 - Nov 16, 2026"
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Max Capacity</label>
                  <input
                    type="number"
                    required
                    value={newEventCapacity}
                    onChange={(e) => setNewEventCapacity(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Banner Image URL</label>
                  <input
                    type="url"
                    value={newEventImage}
                    onChange={(e) => setNewEventImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Description</label>
                  <textarea
                    rows="2"
                    value={newEventDesc}
                    onChange={(e) => setNewEventDesc(e.target.value)}
                    placeholder="Short description of the event..."
                    className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="md:col-span-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg cursor-pointer"
                >
                  Publish & Activate Event
                </button>
              </form>
            </div>
          )}

          {/* Managed Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredManagedEvents.map((ev) => (
              <div key={ev.event_id} className="glass-card rounded-2xl p-5 border border-white/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src={ev.image_url} alt={ev.name} className="w-16 h-16 rounded-xl object-cover" />
                  <div>
                    <h4 className="text-sm font-bold text-white">{ev.name}</h4>
                    <span className="text-xs text-slate-400">{ev.location} • {ev.date}</span>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase">
                        {ev.category}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border uppercase ${ev.status === 'LIVE' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-800 text-slate-400 border-white/10'}`}>
                        {ev.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => updateEventStatus(ev.event_id, ev.status === 'LIVE' ? 'PUBLISHED' : 'LIVE')}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 border border-white/10 flex items-center gap-1 cursor-pointer"
                  >
                    {ev.status === 'LIVE' ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                    <span>{ev.status === 'LIVE' ? 'Pause' : 'Set Live'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedEvent(ev);
                      setActiveTab('overview');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md cursor-pointer"
                  >
                    Manage
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
