import React from 'react';
import { Shield, ShieldAlert, Radio, AlertOctagon, Flame, Navigation } from 'lucide-react';
import RiskMeter from '../components/security/RiskMeter';
import IncidentCard from '../components/security/IncidentCard';
import VenueMap from '../components/map/VenueMap';

export default function SecurityConsole({ snapshot }) {
  const isEmergency = snapshot?.scenario === 'EMERGENCY' || (snapshot?.risk_score >= 80);
  const riskScore = snapshot?.risk_score || 42;

  const emergencyRoute = isEmergency ? [
    [20, 50], // Main Stage bottleneck
    [35, 80], // East bypass path
    [5, 50]   // North Exit
  ] : null;

  return (
    <main className="p-6 space-y-6 max-w-[1800px] w-full mx-auto">
      {/* Tactical Header Sub-Banner */}
      <div className="glass-panel rounded-2xl p-4 border border-red-500/30 bg-red-950/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white uppercase tracking-wider">Tactical Incident Response Console</h2>
            <p className="text-xs text-red-300 font-semibold">Priority 1 High-Density Monitoring & Emergency Dispersal</p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 font-bold text-xs">
          <Radio className="w-3.5 h-3.5 animate-pulse text-red-400" />
          <span>TAC DISPATCH CHANNEL 1 ONLINE</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: Risk Index & Active Incidents */}
        <div className="space-y-6">
          <RiskMeter score={riskScore} />

          <div className="space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Active Crowd Incidents</h3>
            {isEmergency ? (
              <IncidentCard
                zone="MAIN STAGE ZONE"
                densityPct={Math.round(riskScore * 1.02)}
                anomaly="Rapid Crowd Surge (+34% in 30s)"
                response="Deploy Rapid Response Team to Gate 2. Open North Exit Emergency Corridor immediately."
                severity="CRITICAL"
              />
            ) : (
              <div className="glass-card rounded-2xl p-5 border border-emerald-500/30 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                  <Shield className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-emerald-400">No Critical Incidents</h4>
                <p className="text-xs text-slate-400">All venue zones monitoring within nominal safety limits.</p>
              </div>
            )}
          </div>
        </div>

        {/* Center & Right Column: Map with Emergency Route */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-5 border border-white/10 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 px-1">
            <div>
              <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Tactical Evacuation & Egress Map</h3>
              <p className="text-xs text-slate-400">Real-time DBSCAN hazard detection & safety corridor routing</p>
            </div>

            {isEmergency && (
              <span className="px-3 py-1 rounded-full bg-red-600 text-white font-extrabold text-xs animate-pulse flex items-center gap-1.5 shadow-lg">
                <AlertOctagon className="w-4 h-4" /> EVACUATION ROUTE ACTIVE
              </span>
            )}
          </div>

          <div className="flex-1 min-h-[480px]">
            <VenueMap snapshot={snapshot} activeRoute={emergencyRoute} />
          </div>
        </div>

      </div>
    </main>
  );
}
