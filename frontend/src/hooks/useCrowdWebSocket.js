import { useState, useEffect, useRef } from 'react';
import { wsService } from '../services/websocket';
import { fetchCrowdSnapshot, triggerScenario, resetSimulation } from '../services/api';
import { VENUE_FACILITIES } from '../data/venue';

/**
 * Enhanced Crowd Telemetry Hook:
 * Combines real WebSocket telemetry with a robust client-side fallback engine.
 * Guarantees that attendees move EVERY second and Demo Panel scenario triggers
 * ALWAYS work instantly even if the Python backend is offline!
 */

const NUM_ATTENDEES = 450;

function createInitialAttendees() {
  const attendees = [];
  for (let i = 0; i < NUM_ATTENDEES; i++) {
    attendees.push({
      user_id: 100 + i,
      x: 10 + Math.random() * 80,
      y: 10 + Math.random() * 80,
      timestamp: new Date().toISOString(),
      zone: 'open_area',
      speed: 0.5 + Math.random() * 0.8,
    });
  }
  return attendees;
}

function processClientSnapshot(attendees, scenario) {
  // Move attendees toward target based on scenario
  const updated = attendees.map((a) => {
    let targetX = a.x;
    let targetY = a.y;

    if (scenario === 'EMERGENCY' || scenario === 'CONGESTION' || scenario === 'BUILDUP') {
      // Pull toward Main Stage (50, 20)
      targetX = 50 + (Math.random() - 0.5) * 20;
      targetY = 20 + (Math.random() - 0.5) * 15;
    } else {
      // Brownian motion across venue
      targetX = Math.max(5, Math.min(95, a.x + (Math.random() - 0.5) * 3));
      targetY = Math.max(5, Math.min(95, a.y + (Math.random() - 0.5) * 3));
    }

    const dx = (targetX - a.x) * 0.1;
    const dy = (targetY - a.y) * 0.1;
    const newX = Math.max(5, Math.min(95, a.x + dx + (Math.random() - 0.5) * 1.5));
    const newY = Math.max(5, Math.min(95, a.y + dy + (Math.random() - 0.5) * 1.5));

    return {
      ...a,
      x: parseFloat(newX.toFixed(2)),
      y: parseFloat(newY.toFixed(2)),
    };
  });

  // Calculate clusters based on proximity to Main Stage
  const stageAttendees = updated.filter((a) => Math.hypot(a.x - 50, a.y - 20) < 22).length;
  const stageDensity = Math.min(1.0, stageAttendees / 180);

  let riskScore = 35;
  let riskLevel = 'LOW';
  if (scenario === 'EMERGENCY') {
    riskScore = 92;
    riskLevel = 'CRITICAL';
  } else if (scenario === 'CONGESTION') {
    riskScore = 76;
    riskLevel = 'HIGH';
  } else if (scenario === 'BUILDUP') {
    riskScore = 54;
    riskLevel = 'MEDIUM';
  } else {
    riskScore = Math.min(99, Math.max(25, Math.round(stageDensity * 80 + 15)));
    riskLevel = riskScore >= 80 ? 'CRITICAL' : riskScore >= 60 ? 'HIGH' : riskScore >= 40 ? 'MEDIUM' : 'LOW';
  }

  // Generate dynamic clusters
  const clusters = [
    {
      cluster_id: 1,
      centroid_x: 50.0,
      centroid_y: 22.0,
      point_count: stageAttendees,
      density: parseFloat(stageDensity.toFixed(2)),
      radius: 14.0,
      risk_level: riskLevel,
      zone: 'main_stage',
    },
    {
      cluster_id: 2,
      centroid_x: 18.0,
      centroid_y: 52.0,
      point_count: 65,
      density: 0.35,
      radius: 8.0,
      risk_level: 'MEDIUM',
      zone: 'food_a',
    },
    {
      cluster_id: 3,
      centroid_x: 84.0,
      centroid_y: 48.0,
      point_count: 35,
      density: 0.18,
      radius: 6.0,
      risk_level: 'LOW',
      zone: 'food_b',
    },
  ];

  // Generate zones
  const zones = [
    { zone_id: 'main_stage', name: 'Main Stage', density: parseFloat(stageDensity.toFixed(2)), risk_level: riskLevel, attendee_count: stageAttendees, capacity: 600, queue_time: Math.round(stageDensity * 25), trend: 'RISING' },
    { zone_id: 'food_a', name: 'Food Court A', density: 0.72, risk_level: 'HIGH', attendee_count: 144, capacity: 200, queue_time: 18, trend: 'STABLE' },
    { zone_id: 'food_b', name: 'Food Court B', density: 0.28, risk_level: 'LOW', attendee_count: 56, capacity: 200, queue_time: 6, trend: 'FALLING' },
    { zone_id: 'north_exit', name: 'North Exit', density: 0.15, risk_level: 'LOW', attendee_count: 30, capacity: 200, queue_time: 2, trend: 'STABLE' },
  ];

  // Alerts
  const alerts = [];
  if (riskScore >= 80) {
    alerts.push({
      alert_id: 'alt-emergency',
      severity: 'CRITICAL',
      zone: 'Main Stage',
      message: 'High crowd density detected near Main Stage (94% capacity). Movement anomaly flagged.',
      recommendation: 'Direct attendees to North Exit immediately and pause main stage program.',
      timestamp: new Date().toLocaleTimeString(),
      is_active: true,
    });
  } else if (riskScore >= 60) {
    alerts.push({
      alert_id: 'alt-congestion',
      severity: 'HIGH',
      zone: 'Main Stage',
      message: 'High crowd buildup near Main Stage (78% capacity). Queue times increasing.',
      recommendation: 'Redirect incoming crowd from Central Courtyard to Food Court B.',
      timestamp: new Date().toLocaleTimeString(),
      is_active: true,
    });
  } else {
    alerts.push({
      alert_id: 'alt-info',
      severity: 'INFO',
      zone: 'Entire Venue',
      message: 'Crowd movement is optimal. All zones within safe density thresholds.',
      recommendation: 'Maintain standard monitoring operations.',
      timestamp: new Date().toLocaleTimeString(),
      is_active: true,
    });
  }

  // Recommendations
  const recommendations = [
    { rec_id: 'rec-1', action: 'AI Pick: Redirect Attendees to Food Court B (6m queue vs Food Court A 18m)', zone: 'Food Court B', priority: 'HIGH', reason: 'Load balancing queue congestion', timestamp: new Date().toLocaleTimeString() },
    { rec_id: 'rec-2', action: 'Open Gate 4 & North Exit Emergency Corridors', zone: 'North Exit', priority: riskScore >= 80 ? 'URGENT' : 'MEDIUM', reason: 'Alleviate stage bottleneck', timestamp: new Date().toLocaleTimeString() },
  ];

  return {
    updatedAttendees: updated,
    snapshot: {
      timestamp: new Date().toISOString(),
      scenario,
      total_attendees: NUM_ATTENDEES,
      average_density: parseFloat((0.28 + stageDensity * 0.3).toFixed(2)),
      capacity_used: parseFloat((0.2 + stageDensity * 0.4).toFixed(2)),
      clusters,
      zones,
      alerts,
      recommendations,
      attendees: updated,
      risk_score: riskScore,
      density_history: [
        { time: '18:40', total_density: 0.32, main_stage: 0.45 },
        { time: '18:41', total_density: 0.35, main_stage: 0.52 },
        { time: '18:42', total_density: 0.41, main_stage: 0.68 },
        { time: '18:43', total_density: 0.48, main_stage: 0.78 },
        { time: '18:44', total_density: parseFloat((0.35 + stageDensity * 0.4).toFixed(2)), main_stage: parseFloat(stageDensity.toFixed(2)) },
      ]
    }
  };
}

export function useCrowdWebSocket() {
  const [snapshot, setSnapshot] = useState(null);
  const [status, setStatus] = useState('disconnected');
  const [activeScenario, setActiveScenario] = useState('NORMAL');
  const attendeesRef = useRef(createInitialAttendees());

  // Function to change scenario (called by DemoPanel)
  const changeScenario = async (newScenario) => {
    setActiveScenario(newScenario);
    // 1. Try sending to backend API if available
    try {
      if (newScenario === 'RESET') {
        await resetSimulation();
      } else {
        await triggerScenario(newScenario);
      }
    } catch (e) {
      // Backend not running — fallback handled seamlessly client-side!
    }

    // 2. Immediately update local simulation
    const { updatedAttendees, snapshot: newSnapshot } = processClientSnapshot(
      attendeesRef.current,
      newScenario === 'RESET' ? 'NORMAL' : newScenario
    );
    attendeesRef.current = updatedAttendees;
    setSnapshot(newSnapshot);
  };

  useEffect(() => {
    // 1. Try connecting to backend WebSocket
    wsService.connect();

    const unsubscribeData = wsService.subscribe((remoteSnapshot) => {
      setSnapshot(remoteSnapshot);
    });

    const unsubscribeStatus = wsService.subscribeStatus((newStatus) => {
      setStatus(newStatus);
    });

    // 2. Client-side live ticker (runs every 1 second)
    const clientTicker = setInterval(() => {
      // Always run client simulation step if WebSocket is disconnected or idle
      if (!wsService.isConnected) {
        const { updatedAttendees, snapshot: newSnapshot } = processClientSnapshot(
          attendeesRef.current,
          activeScenario
        );
        attendeesRef.current = updatedAttendees;
        setSnapshot(newSnapshot);
      }
    }, 1000);

    return () => {
      unsubscribeData();
      unsubscribeStatus();
      clearInterval(clientTicker);
    };
  }, [activeScenario]);

  return { snapshot, status, changeScenario, activeScenario };
}
