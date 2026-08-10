"""
Demo Simulation Control Router
==============================
Endpoints for judges / presenters to trigger scenarios:
- NORMAL
- BUILDUP
- CONGESTION
- EMERGENCY
- RESET
"""

from fastapi import APIRouter
from pydantic import BaseModel

from app.simulator.engine import simulator

router = APIRouter(prefix="/simulation", tags=["Simulation"])


class ScenarioRequest(BaseModel):
    scenario: str   # NORMAL | BUILDUP | CONGESTION | EMERGENCY | RESET


@router.post("/scenario")
def set_scenario(req: ScenarioRequest):
    """Trigger a scenario: NORMAL, BUILDUP, CONGESTION, EMERGENCY, or RESET."""
    simulator.set_scenario(req.scenario)
    return {
        "status": "success",
        "scenario": simulator.scenario,
        "message": f"Simulation scenario set to {simulator.scenario}",
    }


@router.post("/reset")
def reset_simulation():
    """Reset simulation to initial normal state."""
    simulator.set_scenario("RESET")
    return {
        "status": "success",
        "scenario": simulator.scenario,
        "message": "Simulation successfully reset.",
    }
