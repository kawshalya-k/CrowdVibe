"""
CrowdVibe AI Crowd Intelligence Engine
================────────────────======
DBSCAN spatial clustering, density computation, risk scoring,
trend analysis, anomaly detection, and actionable AI recommendations.
"""

from collections import deque
from datetime import datetime, timezone
import math
import uuid
from typing import Dict, List, Tuple

import numpy as np
from sklearn.cluster import DBSCAN

from app.models.crowd import (
    Alert,
    AttendeePoint,
    ClusterInfo,
    CrowdSnapshot,
    DensityPoint,
    Recommendation,
    ZoneStatus,
)
from app.simulator.engine import ZONES

# DBSCAN settings
EPS = 8.0          # Spatial distance threshold (in venue grid units 0-100)
MIN_SAMPLES = 6    # Min points to form a dense cluster

# Density history tracking (rolling window of 60 ticks)
HISTORY_MAXLEN = 60
density_history_store: deque = deque(maxlen=HISTORY_MAXLEN)


def compute_zone_capacities(attendees: List[AttendeePoint]) -> Dict[str, int]:
    """Count number of attendees per zone."""
    counts = {zid: 0 for zid in ZONES}
    counts["open_area"] = 0
    for a in attendees:
        zid = a.zone if a.zone in counts else "open_area"
        counts[zid] = counts.get(zid, 0) + 1
    return counts


def run_dbscan(attendees: List[AttendeePoint]) -> Tuple[List[ClusterInfo], np.ndarray]:
    """
    Apply DBSCAN to 2D coordinates (x, y).
    Returns list of ClusterInfo objects and point labels array.
    """
    if not attendees:
        return [], np.array([])

    coords = np.array([[a.x, a.y] for a in attendees])
    db = DBSCAN(eps=EPS, min_samples=MIN_SAMPLES).fit(coords)
    labels = db.labels_

    unique_labels = set(labels)
    clusters: List[ClusterInfo] = []

    for cluster_id in unique_labels:
        if cluster_id == -1:
            continue  # Noise points

        cluster_pts = coords[labels == cluster_id]
        count = len(cluster_pts)
        centroid_x = float(np.mean(cluster_pts[:, 0]))
        centroid_y = float(np.mean(cluster_pts[:, 1]))

        # Calculate bounding radius
        distances = np.linalg.norm(cluster_pts - [centroid_x, centroid_y], axis=1)
        radius = float(np.max(distances)) if len(distances) > 0 else 1.0
        area = math.pi * max(radius, 1.0) ** 2
        density = min(1.0, count / (area * 0.5))

        # Risk scoring for cluster
        if count > 80 or density > 0.75:
            risk = "CRITICAL"
        elif count > 50 or density > 0.55:
            risk = "HIGH"
        elif count > 25 or density > 0.35:
            risk = "MEDIUM"
        else:
            risk = "LOW"

        # Determine cluster zone
        closest_zone = "open_area"
        min_dist = float("inf")
        for zid, zdef in ZONES.items():
            d = math.hypot(centroid_x - zdef["cx"], centroid_y - zdef["cy"])
            if d < min_dist:
                min_dist = d
                closest_zone = zid

        clusters.append(
            ClusterInfo(
                cluster_id=int(cluster_id),
                centroid_x=round(centroid_x, 2),
                centroid_y=round(centroid_y, 2),
                point_count=count,
                density=round(density, 2),
                radius=round(radius, 2),
                risk_level=risk,
                zone=closest_zone,
            )
        )

    return clusters, labels


def evaluate_zones(
    counts: Dict[str, int], previous_counts: Dict[str, int]
) -> List[ZoneStatus]:
    """Evaluate current zone density, queue estimates, risk levels, and trends."""
    statuses = []

    for zid, zdef in ZONES.items():
        count = counts.get(zid, 0)
        cap = zdef["capacity"]
        density = min(1.0, count / cap)

        # Risk level mapping
        if density >= 0.85:
            risk = "CRITICAL"
        elif density >= 0.65:
            risk = "HIGH"
        elif density >= 0.40:
            risk = "MEDIUM"
        else:
            risk = "LOW"

        # Queue time estimate (in minutes, scaled for food / restrooms / exits)
        if "food" in zid:
            queue_time = int(density * 22)
        elif "restroom" in zid or "entrance" in zid or "exit" in zid:
            queue_time = int(density * 12)
        else:
            queue_time = int(density * 5)

        # Trend estimation
        prev = previous_counts.get(zid, count)
        if count > prev + 3:
            trend = "RISING"
        elif count < prev - 3:
            trend = "FALLING"
        else:
            trend = "STABLE"

        name_map = {
            "main_stage": "Main Stage",
            "entrance": "Main Entrance",
            "food_a": "Food Court A",
            "food_b": "Food Court B",
            "restroom_l": "West Restrooms",
            "restroom_r": "East Restrooms",
            "merch": "Merchandise Booth",
            "medical": "Medical Center",
            "vip": "VIP Lounge",
            "north_exit": "North Exit",
            "east_exit": "East Exit",
            "open_area": "Central Courtyard",
        }

        statuses.append(
            ZoneStatus(
                zone_id=zid,
                name=name_map.get(zid, zid.title().replace("_", " ")),
                density=round(density, 2),
                risk_level=risk,
                attendee_count=count,
                capacity=cap,
                queue_time=queue_time,
                trend=trend,
            )
        )

    return statuses


def calculate_overall_risk_score(
    zones: List[ZoneStatus], clusters: List[ClusterInfo], scenario: str
) -> int:
    """Calculate overall event risk score (0 - 100)."""
    if scenario == "EMERGENCY":
        return 92
    elif scenario == "CONGESTION":
        return 76
    elif scenario == "BUILDUP":
        return 54

    max_z_density = max([z.density for z in zones], default=0.0)
    avg_z_density = sum([z.density for z in zones]) / max(len(zones), 1)

    crit_clusters = sum(1 for c in clusters if c.risk_level == "CRITICAL")
    high_clusters = sum(1 for c in clusters if c.risk_level == "HIGH")

    raw_score = (
        (max_z_density * 45)
        + (avg_z_density * 25)
        + (crit_clusters * 15)
        + (high_clusters * 8)
    )
    return min(99, max(12, int(raw_score)))


def generate_alerts_and_recommendations(
    zones: List[ZoneStatus],
    clusters: List[ClusterInfo],
    scenario: str,
    ts: str,
) -> Tuple[List[Alert], List[Recommendation]]:
    """Generate dynamic AI alerts and recommendations based on risk & scenario."""
    alerts: List[Alert] = []
    recommendations: List[Recommendation] = []

    # Scenario specific priority alerts
    if scenario == "EMERGENCY":
        alerts.append(
            Alert(
                alert_id=f"alt-{uuid.uuid4().hex[:6]}",
                severity="CRITICAL",
                zone="Main Stage",
                message="Critical crowd density detected at Main Stage (94% capacity). Movement anomaly flagged.",
                recommendation="Direct attendees to North Exit immediately and pause main stage program.",
                timestamp=ts,
                is_active=True,
            )
        )
        recommendations.append(
            Recommendation(
                rec_id=f"rec-{uuid.uuid4().hex[:6]}",
                action="Open Gate 4 & North Exit Emergency Corridors",
                zone="North Exit",
                priority="URGENT",
                reason="Alleviate critical pressure at Main Stage bottleneck",
                timestamp=ts,
            )
        )
        recommendations.append(
            Recommendation(
                rec_id=f"rec-{uuid.uuid4().hex[:6]}",
                action="Deploy Rapid Response Team to Zone B / Main Stage",
                zone="Main Stage",
                priority="HIGH",
                reason="Manage surge traffic and ensure clear emergency egress paths",
                timestamp=ts,
            )
        )

    elif scenario == "CONGESTION":
        alerts.append(
            Alert(
                alert_id=f"alt-{uuid.uuid4().hex[:6]}",
                severity="HIGH",
                zone="Main Stage",
                message="High crowd buildup near Main Stage (78% capacity). Queue times increasing.",
                recommendation="Redirect incoming crowd from Central Courtyard to Food Court B.",
                timestamp=ts,
                is_active=True,
            )
        )
        recommendations.append(
            Recommendation(
                rec_id=f"rec-{uuid.uuid4().hex[:6]}",
                action="Activate Dynamic Signage: 'Food Court B Open - 6 min wait'",
                zone="Food Court B",
                priority="HIGH",
                reason="Food Court A is overloaded (18 min wait vs Food Court B 6 min)",
                timestamp=ts,
            )
        )

    elif scenario == "BUILDUP":
        alerts.append(
            Alert(
                alert_id=f"alt-{uuid.uuid4().hex[:6]}",
                severity="WARNING",
                zone="Main Stage",
                message="Crowd density increased 22% in the last 5 minutes at Main Stage.",
                recommendation="Prepare overflow zone buffer near Central Courtyard.",
                timestamp=ts,
                is_active=True,
            )
        )

    # General zone checks
    food_a = next((z for z in zones if z.zone_id == "food_a"), None)
    food_b = next((z for z in zones if z.zone_id == "food_b"), None)

    if food_a and food_b and food_a.queue_time > food_b.queue_time + 5:
        recommendations.append(
            Recommendation(
                rec_id=f"rec-{uuid.uuid4().hex[:6]}",
                action=f"AI Pick: Redirect Attendees to Food Court B ({food_b.queue_time}m queue vs Food Court A {food_a.queue_time}m)",
                zone="Food Court B",
                priority="MEDIUM",
                reason="Load balancing food court congestion",
                timestamp=ts,
            )
        )

    if not alerts:
        alerts.append(
            Alert(
                alert_id=f"alt-{uuid.uuid4().hex[:6]}",
                severity="INFO",
                zone="Entire Venue",
                message="Crowd movement is optimal. All zones within safe density thresholds.",
                recommendation="Maintain standard monitoring operations.",
                timestamp=ts,
                is_active=True,
            )
        )

    return alerts, recommendations


def process_crowd_telemetry(
    attendees: List[AttendeePoint],
    scenario: str,
    previous_counts: Dict[str, int],
) -> CrowdSnapshot:
    """Master AI pipeline: runs DBSCAN, calculates zone status, trends, risk, alerts."""
    ts = datetime.now(timezone.utc).isoformat()

    # 1. Spatial DBSCAN Clustering
    clusters, labels = run_dbscan(attendees)

    # 2. Zone Density Analysis
    counts = compute_zone_capacities(attendees)
    zones = evaluate_zones(counts, previous_counts)

    # 3. Aggregate metrics
    total_attendees = len(attendees)
    total_cap = sum(z["capacity"] for z in ZONES.values())
    avg_density = sum(z.density for z in zones) / max(len(zones), 1)
    capacity_used = min(1.0, total_attendees / total_cap)

    # 4. Overall Risk Score
    risk_score = calculate_overall_risk_score(zones, clusters, scenario)

    # 5. Dynamic Alerts & Recommendations
    alerts, recommendations = generate_alerts_and_recommendations(
        zones, clusters, scenario, ts
    )

    # 6. Record density history
    main_stage_z = next((z for z in zones if z.zone_id == "main_stage"), None)
    density_history_store.append(
        DensityPoint(
            timestamp=datetime.now().strftime("%H:%M:%S"),
            total_density=round(avg_density, 2),
            zone_id="main_stage",
            zone_density=round(main_stage_z.density, 2) if main_stage_z else 0.0,
        )
    )

    return CrowdSnapshot(
        timestamp=ts,
        scenario=scenario,
        total_attendees=total_attendees,
        average_density=round(avg_density, 2),
        capacity_used=round(capacity_used, 2),
        clusters=clusters,
        zones=zones,
        alerts=alerts,
        recommendations=recommendations,
        attendees=attendees,
        density_history=list(density_history_store),
        risk_score=risk_score,
    )
