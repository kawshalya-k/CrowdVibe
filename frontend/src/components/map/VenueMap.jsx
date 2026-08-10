import React, { useEffect, useRef, useState } from 'react';
import { VENUE_FACILITIES } from '../../data/venue';

// ── Semantic color map matching the CSS --facility-* tokens ──────
const FACILITY_COLORS = {
  stage:    { bg: 'rgba(139,92,246,0.95)',  border: '#a78bfa', glow: 'rgba(139,92,246,0.5)',  emoji: '🎶', label: '#c4b5fd' },
  entrance: { bg: 'rgba(59,130,246,0.95)',  border: '#60a5fa', glow: 'rgba(59,130,246,0.45)', emoji: '🚶', label: '#93c5fd' },
  exit:     { bg: 'rgba(16,185,129,0.95)',  border: '#34d399', glow: 'rgba(16,185,129,0.45)', emoji: '🚪', label: '#6ee7b7' },
  food:     { bg: 'rgba(245,158,11,0.95)',  border: '#fbbf24', glow: 'rgba(245,158,11,0.45)', emoji: '🍔', label: '#fde68a' },
  restroom: { bg: 'rgba(14,165,233,0.95)',  border: '#38bdf8', glow: 'rgba(14,165,233,0.45)', emoji: '🚻', label: '#bae6fd' },
  merch:    { bg: 'rgba(168,85,247,0.95)',  border: '#c084fc', glow: 'rgba(168,85,247,0.45)', emoji: '🛍️', label: '#e9d5ff' },
  medical:  { bg: 'rgba(244,63,94,0.95)',   border: '#fb7185', glow: 'rgba(244,63,94,0.5)',   emoji: '🏥', label: '#fda4af' },
  vip:      { bg: 'rgba(234,179,8,0.95)',   border: '#facc15', glow: 'rgba(234,179,8,0.45)',  emoji: '👑', label: '#fef08a' },
  security: { bg: 'rgba(100,116,139,0.95)', border: '#94a3b8', glow: 'rgba(100,116,139,0.4)', emoji: '🛡️', label: '#cbd5e1' },
  info:     { bg: 'rgba(6,182,212,0.95)',   border: '#22d3ee', glow: 'rgba(6,182,212,0.45)',  emoji: 'ℹ️', label: '#a5f3fc' },
};

export default function VenueMap({ 
  snapshot, 
  activeRoute, 
  userLocation,
  initialShowLabels = true,
  initialShowLegend = true
}) {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const heatLayerRef = useRef(null);
  const markersGroupRef = useRef(null);
  const routePolylineRef = useRef(null);
  const clusterCirclesRef = useRef(null);
  const userMarkerRef = useRef(null);

  const [showLabels, setShowLabels] = useState(initialShowLabels);
  const [showLegend, setShowLegend] = useState(initialShowLegend);
  const [showSettings, setShowSettings] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;
    const L = window.L;
    if (!L) return;

    // Create Leaflet Map on a simple 0-100 venue grid coordinate system
    const map = L.map(mapRef.current, {
      center: [50, 50],
      zoom: 3,
      minZoom: 2,
      maxZoom: 5,
      zoomControl: true,
      attributionControl: false,
      crs: L.CRS.Simple,
    });

    // Position zoom control top-right
    map.zoomControl.setPosition('topright');

    const bounds = [[0, 0], [100, 100]];
    map.fitBounds(bounds);
    leafletMap.current = map;

    markersGroupRef.current = L.featureGroup().addTo(map);
    clusterCirclesRef.current = L.featureGroup().addTo(map);

    // Draw venue perimeter border
    L.rectangle(bounds, {
      color: 'rgba(139, 92, 246, 0.3)',
      weight: 1.5,
      fill: false,
      dashArray: '6,4',
    }).addTo(map);

    // Draw subtle grid lines
    for (let i = 20; i < 100; i += 20) {
      L.polyline([[0, i], [100, i]], { color: 'rgba(255,255,255,0.04)', weight: 1 }).addTo(map);
      L.polyline([[i, 0], [i, 100]], { color: 'rgba(255,255,255,0.04)', weight: 1 }).addTo(map);
    }

    setMapReady(true);

    return () => {
      map.remove();
      leafletMap.current = null;
      setMapReady(false);
    };
  }, []);

  // ── Render Facility Markers on map ready or label toggle ────────
  useEffect(() => {
    if (!mapReady) return;
    const map = leafletMap.current;
    const L = window.L;
    if (!map || !L || !markersGroupRef.current) return;

    markersGroupRef.current.clearLayers();

    VENUE_FACILITIES.forEach(fac => {
      const theme = FACILITY_COLORS[fac.type] || FACILITY_COLORS['info'];

      let htmlContent = '';
      let iconSize = [];
      let iconAnchor = [];

      if (showLabels) {
        // Detailed labeled badge
        htmlContent = `
          <div style="
            background: ${theme.bg};
            border: 1.5px solid ${theme.border};
            box-shadow: 0 3px 12px rgba(0,0,0,0.55), 0 0 14px ${theme.glow};
            padding: 3px 9px;
            border-radius: 20px;
            display: flex;
            align-items: center;
            gap: 5px;
            color: white;
            font-weight: 700;
            font-size: 11px;
            font-family: Inter, sans-serif;
            white-space: nowrap;
            letter-spacing: 0.01em;
          ">
            <span style="font-size:13px;line-height:1;">${theme.emoji}</span>
            <span style="color:${theme.label};">${fac.name}</span>
          </div>
        `;
        iconSize = [130, 28];
        iconAnchor = [65, 14];
      } else {
        // Compact circular badge (icon only)
        htmlContent = `
          <div style="
            background: ${theme.bg};
            border: 2px solid ${theme.border};
            box-shadow: 0 4px 14px rgba(0,0,0,0.6), 0 0 15px ${theme.glow};
            width: 28px;
            height: 28px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 14px;
            line-height: 1;
          ">
            <span>${theme.emoji}</span>
          </div>
        `;
        iconSize = [28, 28];
        iconAnchor = [14, 14];
      }

      const htmlIcon = L.divIcon({
        className: 'custom-facility-pin',
        html: htmlContent,
        iconSize: iconSize,
        iconAnchor: iconAnchor,
      });

      const marker = L.marker([fac.y, fac.x], { icon: htmlIcon });

      marker.bindPopup(`
        <div style="
          font-family: Inter, sans-serif;
          padding: 10px 14px;
          background: #111827;
          color: #f8fafc;
          border-radius: 10px;
          min-width: 160px;
          border: 1px solid rgba(255,255,255,0.08);
        ">
          <div style="font-size:22px;margin-bottom:6px;">${theme.emoji}</div>
          <h4 style="font-weight:800;font-size:13px;color:${theme.border};margin:0 0 4px;">${fac.name}</h4>
          <div style="font-size:11px;color:#94a3b8;">
            Zone Capacity: <strong style="color:#f1f5f9;">${fac.capacity}</strong>
          </div>
          <div style="
            margin-top:8px;
            padding:4px 8px;
            background:rgba(255,255,255,0.06);
            border-radius:6px;
            font-size:10px;
            color:#64748b;
            text-transform:uppercase;
            letter-spacing:0.06em;
          ">${fac.type} facility</div>
        </div>
      `);

      marker.addTo(markersGroupRef.current);
    });
  }, [mapReady, showLabels]);

  // ── Update heatmap and DBSCAN cluster boundaries ──────────────
  useEffect(() => {
    const map = leafletMap.current;
    const L = window.L;
    if (!map || !L || !snapshot) return;

    // 1. Heatmap layer
    if (snapshot.attendees && L.heatLayer) {
      const heatPoints = snapshot.attendees.map(a => [a.y, a.x, 0.8]);
      if (heatLayerRef.current) map.removeLayer(heatLayerRef.current);
      heatLayerRef.current = L.heatLayer(heatPoints, {
        radius: 20,
        blur: 16,
        maxZoom: 5,
        gradient: {
          0.2: '#06b6d4',  // cyan — low density
          0.4: '#10b981',  // emerald — medium-low
          0.6: '#f59e0b',  // amber — medium-high
          0.8: '#f97316',  // orange — high
          1.0: '#f43f5e',  // rose — critical
        }
      }).addTo(map);
    }

    // 2. DBSCAN cluster boundary circles
    if (clusterCirclesRef.current) {
      clusterCirclesRef.current.clearLayers();
      if (snapshot.clusters) {
        snapshot.clusters.forEach(cluster => {
          const colorMap = {
            CRITICAL: '#f43f5e',
            HIGH:     '#f97316',
            MEDIUM:   '#f59e0b',
            LOW:      '#10b981',
          };
          const color = colorMap[cluster.risk_level] || '#06b6d4';

          const circle = L.circle([cluster.centroid_y, cluster.centroid_x], {
            radius: Math.max(cluster.radius, 5),
            color: color,
            weight: 2,
            dashArray: '5, 5',
            fillColor: color,
            fillOpacity: 0.18,
          });

          circle.bindTooltip(
            `<div style="font-family:Inter,sans-serif;font-size:11px;line-height:1.5;padding:4px 8px;background:#111827;border-radius:8px;color:#f1f5f9;border:1px solid rgba(255,255,255,0.1);">
              <strong style="color:${color};">Crowd Cluster #${cluster.cluster_id}</strong><br/>
              ${cluster.point_count} Attendees &bull; Risk: <strong>${cluster.risk_level}</strong>
            </div>`,
            { permanent: false, direction: 'top', className: 'custom-tooltip' }
          );

          circle.addTo(clusterCirclesRef.current);
        });
      }
    }
  }, [snapshot]);

  // ── Active safe-route polyline ────────────────────────────────
  useEffect(() => {
    const map = leafletMap.current;
    const L = window.L;
    if (!map || !L) return;

    if (routePolylineRef.current) {
      map.removeLayer(routePolylineRef.current);
      routePolylineRef.current = null;
    }

    if (activeRoute && activeRoute.length > 0) {
      // Glowing route — two stacked polylines (wide glow + narrow line)
      L.polyline(activeRoute, {
        color: 'rgba(16,185,129,0.25)',
        weight: 14,
        lineCap: 'round',
      }).addTo(map);

      routePolylineRef.current = L.polyline(activeRoute, {
        color: '#10b981',
        weight: 4,
        dashArray: '10, 8',
        lineCap: 'round',
      }).addTo(map);

      map.fitBounds(routePolylineRef.current.getBounds(), { padding: [30, 30] });
    }
  }, [activeRoute]);

  // ── User location marker ──────────────────────────────────────
  useEffect(() => {
    const map = leafletMap.current;
    const L = window.L;
    if (!map || !L) return;
    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
      userMarkerRef.current = null;
    }
    if (userLocation) {
      const userIcon = L.divIcon({
        className: '',
        html: `
          <div style="position:relative;width:20px;height:20px;">
            <div style="
              position:absolute;inset:0;
              background:rgba(139,92,246,0.3);
              border-radius:50%;
              animation:pulseRing 1.5s ease-out infinite;
            "></div>
            <div style="
              position:absolute;inset:4px;
              background:#8b5cf6;
              border:2px solid white;
              border-radius:50%;
              box-shadow:0 0 10px rgba(139,92,246,0.8);
            "></div>
          </div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });
      userMarkerRef.current = L.marker([userLocation.y, userLocation.x], { icon: userIcon }).addTo(map);
    }
  }, [userLocation]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden glass-panel border border-white/10">
      {/* Map Canvas */}
      <div ref={mapRef} className="w-full h-full min-h-[420px] z-10" />

      {/* Top-left Header Overlay */}
      <div className="absolute top-3 left-3 z-[1000] pointer-events-none flex items-center gap-2">
        <div className="glass-panel px-3.5 py-2 rounded-xl border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
          <span>Live Venue Map</span>
          {snapshot && (
            <span className="text-slate-400 border-l border-white/10 pl-2 text-[11px] font-medium">
              {snapshot.total_attendees} attendees
            </span>
          )}
        </div>
      </div>

      {/* Map Settings Overlay Control */}
      <div className="absolute top-[90px] right-3 z-[1010] flex flex-col items-end">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 rounded-lg bg-[#111827]/90 hover:bg-slate-800 border border-white/15 text-slate-200 hover:text-white shadow-lg transition-all flex items-center justify-center pointer-events-auto backdrop-blur-md"
          title="Map Settings"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            className="w-4 h-4"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
          </svg>
        </button>

        {showSettings && (
          <div className="mt-2 glass-panel p-3 rounded-xl border border-white/10 text-xs text-slate-300 w-44 shadow-2xl flex flex-col gap-2.5 pointer-events-auto scale-up">
            <div className="font-extrabold text-[10px] text-slate-400 uppercase tracking-wider">Map Options</div>
            
            {/* Toggle Labels */}
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="group-hover:text-white transition-colors">Show Labels</span>
              <input
                type="checkbox"
                checked={showLabels}
                onChange={(e) => setShowLabels(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-white/20 bg-slate-900 text-purple-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
              />
            </label>

            {/* Toggle Legends */}
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="group-hover:text-white transition-colors">Show Legends</span>
              <input
                type="checkbox"
                checked={showLegend}
                onChange={(e) => setShowLegend(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-white/20 bg-slate-900 text-purple-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
              />
            </label>
          </div>
        )}
      </div>

      {/* Bottom-left Legend */}
      {showLegend && (
        <div className="absolute bottom-3 left-3 z-[1000] glass-panel p-3 rounded-xl border border-white/10 text-[11px] text-slate-300 space-y-2">
          <div className="font-extrabold text-slate-400 uppercase tracking-wider text-[10px]">Density Legend</div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: '#06b6d4' }} />
              <span>Low (&lt;40%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: '#10b981' }} />
              <span>Medium (40–65%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: '#f59e0b' }} />
              <span>High (65–85%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: '#f43f5e' }} />
              <span>Critical (&gt;85%)</span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom-right: Facility type legend */}
      {showLegend && (
        <div className="absolute bottom-3 right-3 z-[1000] glass-panel p-3 rounded-xl border border-white/10 text-[10px] space-y-1.5">
          <div className="font-extrabold text-slate-400 uppercase tracking-wider mb-1">Facilities</div>
          {[
            { type: 'stage',    label: 'Stage / Performance' },
            { type: 'food',     label: 'Food & Drink' },
            { type: 'restroom', label: 'Restrooms' },
            { type: 'medical',  label: 'Medical / First Aid' },
            { type: 'exit',     label: 'Exits & Entrances' },
            { type: 'merch',    label: 'Merchandise' },
            { type: 'vip',      label: 'VIP Lounge' },
          ].map(({ type, label }) => {
            const t = FACILITY_COLORS[type];
            return (
              <div key={type} className="flex items-center gap-2 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: t.border }} />
                <span>{t.emoji} {label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
