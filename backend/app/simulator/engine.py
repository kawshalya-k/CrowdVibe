"""
CrowdVibe Crowd Simulator
=========================
Generates synthetic attendee telemetry for the MVP demo.

Architecture note:
  This module simulates what real BLE beacons / WiFi triangulation /
  mobile SDK pings would provide in production.  The AI engine
  (crowd_engine.py) is intentionally decoupled from this layer so that
  real sensor data can replace it with zero changes to the AI layer.

Coordinate system: 0–100 on both axes (normalised venue grid).
"""

import asyncio
import math
import random
import time
from datetime import datetime, timezone
from typing import Dict, List

import numpy as np

from app.models.crowd import AttendeePoint

# ──────────────────────────────────────────────────────────────────────────────
# Venue zone definitions (must match frontend data/venue.js)
# ──────────────────────────────────────────────────────────────────────────────
ZONES = {
    "entrance":    {"cx": 50, "cy": 95, "rx": 12, "ry": 5,  "cap": 300},
    "main_stage":  {"cx": 50, "cy": 20, "rx": 20, "ry": 15, "cap": 600},
    "food_a":      {"cx": 15, "cy": 50, "rx": 10, "ry": 8,  "cap": 200},
    "food_b":      {"cx": 85, "cy": 50, "rx": 10, "ry": 8,  "cap": 200},
    "restroom_l":  {"cx": 10, "cy": 30, "rx": 6,  "ry": 5,  "cap": 80},
    "restroom_r":  {"cx": 90, "cy": 30, "rx": 6,  "ry": 5,  "cap": 80},
    "merch":       {"cx": 30, "cy": 75, "rx": 10, "ry": 6,  "cap": 150},
    "medical":     {"cx": 70, "cy": 75, "rx": 8,  "ry": 6,  "cap": 50},
    "vip":         {"cx": 50, "cy": 38, "rx": 8,  "ry": 6,  "cap": 120},
    "north_exit":  {"cx": 50, "cy": 5,  "rx": 8,  "ry": 4,  "cap": 200},
    "east_exit":   {"cx": 95, "cy": 50, "rx": 5,  "ry": 8,  "cap": 200},
    "open_area":   {"cx": 50, "cy": 60, "rx": 25, "ry": 18, "cap": 800},
}

NUM_ATTENDEES = 500
TICK_INTERVAL = 1.0          # seconds between position updates
NOISE_SCALE   = 1.2          # brownian motion amplitude
ATTRACTION    = 0.06         # pull strength toward target zone


def _zone_for_point(x: float, y: float) -> str:
    """Return the zone id of the nearest zone center."""
    best, best_d = "open_area", float("inf")
    for zid, z in ZONES.items():
        d = math.hypot(x - z["cx"], y - z["cy"])
        if d < best_d:
            best_d, best = d, zid
    return best


class CrowdSimulator:
    """Async simulator that maintains attendee positions and scenario state."""

    def __init__(self):
        self.scenario: str = "NORMAL"
        self._positions: np.ndarray = np.zeros((NUM_ATTENDEES, 2))
        self._velocities: np.ndarray = np.zeros((NUM_ATTENDEES, 2))
        self._targets: np.ndarray = np.zeros((NUM_ATTENDEES, 2))
        self._running: bool = False
        self._tick_count: int = 0
        self._history: list = []          # rolling density history
        self._init_positions()

    # ── Initialisation ──────────────────────────────────────────────────────

    def _init_positions(self):
        """Scatter attendees across the venue using zone weights."""
        weights = {
            "open_area":  0.30,
            "main_stage": 0.20,
            "food_a":     0.10,
            "food_b":     0.10,
            "merch":      0.08,
            "vip":        0.06,
            "restroom_l": 0.04,
            "restroom_r": 0.04,
            "medical":    0.02,
            "entrance":   0.04,
            "north_exit": 0.01,
            "east_exit":  0.01,
        }
        idx = 0
        for zid, frac in weights.items():
            count = int(NUM_ATTENDEES * frac)
            z = ZONES[zid]
            for _ in range(count):
                if idx >= NUM_ATTENDEES:
                    break
                x = np.clip(np.random.normal(z["cx"], z["rx"] * 0.6), 2, 98)
                y = np.clip(np.random.normal(z["cy"], z["ry"] * 0.6), 2, 98)
                self._positions[idx] = [x, y]
                self._targets[idx]   = [x, y]
                idx += 1
        # fill any remainder
        while idx < NUM_ATTENDEES:
            self._positions[idx] = [random.uniform(10, 90), random.uniform(10, 90)]
            idx += 1

    # ── Scenario control ────────────────────────────────────────────────────

    def set_scenario(self, scenario: str):
        self.scenario = scenario.upper()
        if self.scenario == "RESET" or self.scenario == "NORMAL":
            self.scenario = "NORMAL"
            self._init_positions()
        elif self.scenario == "BUILDUP":
            self._set_targets_toward("main_stage", fraction=0.55)
        elif self.scenario == "CONGESTION":
            self._set_targets_toward("main_stage", fraction=0.80)
        elif self.scenario == "EMERGENCY":
            self._set_targets_toward("main_stage", fraction=0.92)

    def _set_targets_toward(self, zone_id: str, fraction: float):
        """Pull a fraction of attendees toward a zone."""
        z = ZONES[zone_id]
        n_move = int(NUM_ATTENDEES * fraction)
        indices = np.random.choice(NUM_ATTENDEES, n_move, replace=False)
        for i in indices:
            noise_x = np.random.normal(0, z["rx"] * 0.4)
            noise_y = np.random.normal(0, z["ry"] * 0.4)
            self._targets[i] = [
                np.clip(z["cx"] + noise_x, 2, 98),
                np.clip(z["cy"] + noise_y, 2, 98),
            ]

    # ── Physics tick ────────────────────────────────────────────────────────

    def _tick(self):
        """Advance positions one step toward targets with brownian noise."""
        delta = self._targets - self._positions
        self._positions += ATTRACTION * delta
        noise = np.random.normal(0, NOISE_SCALE, self._positions.shape)
        self._positions += noise
        np.clip(self._positions, 2, 98, out=self._positions)
        self._tick_count += 1

    # ── Public snapshot ─────────────────────────────────────────────────────

    def get_attendees(self) -> List[AttendeePoint]:
        ts = datetime.now(timezone.utc).isoformat()
        attendees = []
        for i, (x, y) in enumerate(self._positions):
            speed = float(np.linalg.norm(
                self._velocities[i]) if self._velocities[i].any() else
                abs(np.random.normal(0.5, 0.2))
            )
            attendees.append(AttendeePoint(
                user_id=i + 100,
                x=float(x),
                y=float(y),
                timestamp=ts,
                zone=_zone_for_point(float(x), float(y)),
                speed=round(speed, 2),
            ))
        return attendees

    # ── Async run loop ──────────────────────────────────────────────────────

    async def run(self, on_tick_callback):
        """Main async loop — calls on_tick_callback(attendees) every tick."""
        self._running = True
        while self._running:
            await asyncio.sleep(TICK_INTERVAL)
            self._tick()
            attendees = self.get_attendees()
            await on_tick_callback(attendees)

    def stop(self):
        self._running = False


# Global singleton
simulator = CrowdSimulator()
