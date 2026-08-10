from pydantic import BaseModel
from typing import List, Optional


class Facility(BaseModel):
    id: str
    name: str
    type: str       # stage | entrance | exit | food | restroom | merch | medical | vip
    x: float        # 0–100 grid
    y: float        # 0–100 grid
    capacity: int


class VenueZoneDef(BaseModel):
    zone_id: str
    name: str
    x: float
    y: float
    width: float
    height: float
    capacity: int
    color: str


class EventCreate(BaseModel):
    name: str
    category: str   # Music | Sports | Conference | Exhibition
    location: str
    date: str
    description: str
    total_capacity: int
    image_url: str
    facilities: Optional[List[Facility]] = None
    zones: Optional[List[VenueZoneDef]] = None


class EventInfo(BaseModel):
    event_id: str
    organizer_id: str
    name: str
    category: str
    location: str
    date: str
    description: str
    total_capacity: int
    attendee_count: int = 0
    status: str      # DRAFT | PUBLISHED | LIVE | ENDED
    crowd_status: str = "Normal"  # Normal | Moderate | High | Critical
    image_url: str
    facilities: List[Facility]
    zones: List[VenueZoneDef]


class OrganizerInfo(BaseModel):
    organizer_id: str
    name: str
    email: str
    company: str
