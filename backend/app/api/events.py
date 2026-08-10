"""
Event Management & Discovery Router
====================================
CRUD endpoints for events:
- GET /events (List all published events for discovery)
- GET /events/{event_id} (Get single event details)
- POST /events (Create new event by organizer)
- PUT /events/{event_id}/status (Publish / Pause / End event)
"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import uuid

from app.models.events import EventInfo, EventCreate, Facility, VenueZoneDef

router = APIRouter(prefix="/events", tags=["Events"])

# Default facilities template
DEFAULT_FACILITIES = [
    Facility(id="main_stage", name="Main Stage", type="stage", x=50, y=20, capacity=600),
    Facility(id="entrance", name="Main Entrance", type="entrance", x=50, y=95, capacity=300),
    Facility(id="food_a", name="Food Court A", type="food", x=15, y=50, capacity=200),
    Facility(id="food_b", name="Food Court B", type="food", x=85, y=50, capacity=200),
    Facility(id="restroom_l", name="West Restrooms", type="restroom", x=10, y=30, capacity=80),
    Facility(id="restroom_r", name="East Restrooms", type="restroom", x=90, y=30, capacity=80),
    Facility(id="merch", name="Merchandise Booth", type="merch", x=30, y=75, capacity=150),
    Facility(id="medical", name="Medical Center", type="medical", x=70, y=75, capacity=50),
    Facility(id="vip", name="VIP Lounge", type="vip", x=50, y=38, capacity=120),
    Facility(id="north_exit", name="North Exit", type="exit", x=50, y=5, capacity=200),
    Facility(id="east_exit", name="East Exit", type="exit", x=95, y=50, capacity=200),
]

DEFAULT_ZONES = [
    VenueZoneDef(zone_id="main_stage", name="Main Stage Zone", x=50, y=20, width=40, height=30, capacity=600, color="#ef4444"),
    VenueZoneDef(zone_id="open_area", name="Central Courtyard", x=50, y=60, width=50, height=36, capacity=800, color="#3b82f6"),
    VenueZoneDef(zone_id="food_a", name="Food Court A Zone", x=15, y=50, width=20, height=16, capacity=200, color="#f59e0b"),
    VenueZoneDef(zone_id="food_b", name="Food Court B Zone", x=85, y=50, width=20, height=16, capacity=200, color="#10b981"),
    VenueZoneDef(zone_id="merch", name="Merchandise Zone", x=30, y=75, width=20, height=12, capacity=150, color="#8b5cf6"),
    VenueZoneDef(zone_id="medical", name="Medical Zone", x=70, y=75, width=16, height=12, capacity=50, color="#ec4899"),
]

# Simulated In-Memory Database of Events
EVENTS_DB: List[EventInfo] = [
    EventInfo(
        event_id="evt-summer-fest-2026",
        organizer_id="org-101",
        name="Summer Music Festival 2026",
        category="Music",
        location="Colombo Ocean Arena, Sri Lanka",
        date="Aug 22 - Aug 24, 2026",
        description="Sri Lanka's premier 3-day outdoor electronic & live music festival featuring 30+ international and local artists.",
        total_capacity=3000,
        attendee_count=1240,
        status="LIVE",
        crowd_status="Normal",
        image_url="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80",
        facilities=DEFAULT_FACILITIES,
        zones=DEFAULT_ZONES,
    ),
    EventInfo(
        event_id="evt-sports-championship",
        organizer_id="org-101",
        name="National Athletics Championship",
        category="Sports",
        location="Bogambara Stadium, Kandy",
        date="Sep 05, 2026",
        description="Annual track and field championship bringing together top athletes across 18 competitive sports categories.",
        total_capacity=5000,
        attendee_count=3420,
        status="PUBLISHED",
        crowd_status="Moderate",
        image_url="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80",
        facilities=DEFAULT_FACILITIES,
        zones=DEFAULT_ZONES,
    ),
    EventInfo(
        event_id="evt-techexpo-2026",
        organizer_id="org-102",
        name="TechEXPO & AI Summit 2026",
        category="Conference",
        location="Galle International Convention Centre",
        date="Oct 12, 2026",
        description="The largest artificial intelligence, robotics, and startup innovation expo in South Asia.",
        total_capacity=2000,
        attendee_count=850,
        status="PUBLISHED",
        crowd_status="Normal",
        image_url="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
        facilities=DEFAULT_FACILITIES,
        zones=DEFAULT_ZONES,
    )
]


@router.get("", response_model=List[EventInfo])
def list_events(
    category: Optional[str] = None,
    status: Optional[str] = None,
    organizer_id: Optional[str] = None
):
    """List all events (filterable by category, status, or organizer)."""
    results = EVENTS_DB
    if category and category != "All":
        results = [e for e in results if e.category.lower() == category.lower()]
    if status:
        results = [e for e in results if e.status.upper() == status.upper()]
    if organizer_id:
        results = [e for e in results if e.organizer_id == organizer_id]
    return results


@router.get("/{event_id}", response_model=EventInfo)
def get_event(event_id: str):
    """Get single event details."""
    event = next((e for e in EVENTS_DB if e.event_id == event_id), None)
    if not event:
        # Fallback return first event if id matches or default
        return EVENTS_DB[0]
    return event


@router.post("", response_model=EventInfo)
def create_event(payload: EventCreate, organizer_id: str = "org-101"):
    """Create a new event (Organizer feature)."""
    new_event = EventInfo(
        event_id=f"evt-{uuid.uuid4().hex[:8]}",
        organizer_id=organizer_id,
        name=payload.name,
        category=payload.category,
        location=payload.location,
        date=payload.date,
        description=payload.description,
        total_capacity=payload.total_capacity,
        attendee_count=0,
        status="PUBLISHED",
        crowd_status="Normal",
        image_url=payload.image_url or "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80",
        facilities=payload.facilities or DEFAULT_FACILITIES,
        zones=payload.zones or DEFAULT_ZONES,
    )
    EVENTS_DB.insert(0, new_event)
    return new_event


@router.put("/{event_id}/status")
def update_event_status(event_id: str, status: str = Query(..., description="DRAFT | PUBLISHED | LIVE | ENDED")):
    """Update event operational status."""
    event = next((e for e in EVENTS_DB if e.event_id == event_id), None)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    event.status = status.upper()
    return {"status": "success", "event_id": event_id, "new_status": event.status}
