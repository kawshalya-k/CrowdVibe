from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class AttendeePoint(BaseModel):
    user_id: int
    x: float
    y: float
    timestamp: str
    zone: str
    speed: float = 0.0


class ClusterInfo(BaseModel):
    cluster_id: int
    centroid_x: float
    centroid_y: float
    point_count: int
    density: float
    radius: float
    risk_level: str  # LOW | MEDIUM | HIGH | CRITICAL
    zone: str


class ZoneStatus(BaseModel):
    zone_id: str
    name: str
    density: float          # 0.0 – 1.0
    risk_level: str
    attendee_count: int
    capacity: int
    queue_time: int         # minutes
    trend: str              # RISING | STABLE | FALLING


class Alert(BaseModel):
    alert_id: str
    severity: str           # INFO | WARNING | HIGH | CRITICAL
    zone: str
    message: str
    recommendation: str
    timestamp: str
    is_active: bool = True


class Recommendation(BaseModel):
    rec_id: str
    action: str
    zone: str
    priority: str           # LOW | MEDIUM | HIGH | URGENT
    reason: str
    timestamp: str


class DensityPoint(BaseModel):
    timestamp: str
    total_density: float
    zone_id: str
    zone_density: float


class CrowdSnapshot(BaseModel):
    timestamp: str
    scenario: str
    total_attendees: int
    average_density: float
    capacity_used: float    # 0.0 – 1.0
    clusters: List[ClusterInfo]
    zones: List[ZoneStatus]
    alerts: List[Alert]
    recommendations: List[Recommendation]
    attendees: List[AttendeePoint]
    density_history: List[DensityPoint]
    risk_score: int         # 0 – 100


class AnalyticsResponse(BaseModel):
    density_over_time: List[dict]
    zone_utilization: List[dict]
    queue_trends: List[dict]
    movement_trend: List[dict]
