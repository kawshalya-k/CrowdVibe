"""
Crowd REST Endpoints
====================
Provides REST fallbacks and analytical queries for frontend UI components.
"""

from fastapi import APIRouter
from typing import Dict, List
from datetime import datetime, timezone

from app.simulator.engine import simulator
from app.ai.crowd_engine import process_crowd_telemetry, density_history_store
from app.models.crowd import CrowdSnapshot, ZoneStatus, Alert, Recommendation, AnalyticsResponse

router = APIRouter(prefix="/crowd", tags=["Crowd"])

previous_counts: Dict[str, int] = {}


def get_latest_snapshot() -> CrowdSnapshot:
    global previous_counts
    attendees = simulator.get_attendees()
    snapshot = process_crowd_telemetry(attendees, simulator.scenario, previous_counts)
    previous_counts = {z.zone_id: z.attendee_count for z in snapshot.zones}
    return snapshot


@router.get("", response_model=CrowdSnapshot)
def get_crowd_snapshot():
    """Get latest crowd snapshot (AI clustering, zone risk, telemetry)."""
    return get_latest_snapshot()


@router.get("/zones", response_model=List[ZoneStatus])
def get_zones():
    """Get status of all venue zones."""
    snapshot = get_latest_snapshot()
    return snapshot.zones


@router.get("/alerts", response_model=List[Alert])
def get_alerts():
    """Get active AI safety alerts."""
    snapshot = get_latest_snapshot()
    return snapshot.alerts


@router.get("/recommendations", response_model=List[Recommendation])
def get_recommendations():
    """Get dynamic AI recommendations."""
    snapshot = get_latest_snapshot()
    return snapshot.recommendations


@router.get("/analytics", response_model=AnalyticsResponse)
def get_analytics():
    """Get historical analytics data for charts (Recharts)."""
    snapshot = get_latest_snapshot()

    # Density over time
    history_data = [
        {"time": item.timestamp, "total_density": item.total_density, "main_stage": item.zone_density}
        for item in density_history_store
    ]
    if not history_data:
        history_data = [
            {"time": "18:40", "total_density": 0.32, "main_stage": 0.45},
            {"time": "18:41", "total_density": 0.35, "main_stage": 0.52},
            {"time": "18:42", "total_density": 0.41, "main_stage": 0.68},
            {"time": "18:43", "total_density": 0.48, "main_stage": 0.78},
            {"time": "18:44", "total_density": 0.54, "main_stage": 0.94},
        ]

    # Zone utilization
    zone_util = [
        {"name": z.name, "occupancy": z.attendee_count, "capacity": z.capacity, "density_pct": int(z.density * 100)}
        for z in snapshot.zones
    ]

    # Queue trends
    queue_trends = [
        {"name": "Food Court A", "queue": next((z.queue_time for z in snapshot.zones if z.zone_id == "food_a"), 18)},
        {"name": "Food Court B", "queue": next((z.queue_time for z in snapshot.zones if z.zone_id == "food_b"), 6)},
        {"name": "West Restrooms", "queue": next((z.queue_time for z in snapshot.zones if z.zone_id == "restroom_l"), 8)},
        {"name": "East Restrooms", "queue": next((z.queue_time for z in snapshot.zones if z.zone_id == "restroom_r"), 3)},
        {"name": "North Exit", "queue": next((z.queue_time for z in snapshot.zones if z.zone_id == "north_exit"), 2)},
    ]

    # Movement trend
    movement = [
        {"zone": "Main Stage", "flow_in": 45, "flow_out": 12},
        {"zone": "Central Courtyard", "flow_in": 30, "flow_out": 28},
        {"zone": "Food Court A", "flow_in": 15, "flow_out": 22},
        {"zone": "North Exit", "flow_in": 8, "flow_out": 35},
    ]

    return AnalyticsResponse(
        density_over_time=history_data,
        zone_utilization=zone_util,
        queue_trends=queue_trends,
        movement_trend=movement,
    )
