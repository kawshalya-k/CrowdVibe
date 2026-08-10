"""
CrowdVibe FastAPI Backend Entry Point
====================================
"""

import asyncio
from contextlib import asynccontextmanager
import json
import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.api import crowd, events, simulation
from app.simulator.engine import simulator
from app.ai.crowd_engine import process_crowd_telemetry
from app.websocket.manager import manager

load_dotenv()

# Background broadcast task reference
background_sim_task = None
previous_counts_ws = {}


async def simulation_loop():
    """Background async task running simulation & broadcasting snapshot via WebSocket."""
    global previous_counts_ws
    while True:
        try:
            await asyncio.sleep(1.0)
            if manager.active_connections:
                attendees = simulator.get_attendees()
                snapshot = process_crowd_telemetry(
                    attendees, simulator.scenario, previous_counts_ws
                )
                previous_counts_ws = {z.zone_id: z.attendee_count for z in snapshot.zones}
                snapshot_json = snapshot.model_dump_json()
                await manager.broadcast(snapshot_json)
        except asyncio.CancelledError:
            break
        except Exception as e:
            print(f"[Simulation Loop Error] {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    global background_sim_task
    print("[CrowdVibe Engine] Starting async simulation loop...")
    background_sim_task = asyncio.create_task(simulation_loop())
    yield
    # Shutdown
    print("[CrowdVibe Engine] Stopping async simulation loop...")
    if background_sim_task:
        background_sim_task.cancel()


app = FastAPI(
    title="CrowdVibe API",
    description="AI-powered real-time crowd management & event optimization platform.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
origins_env = os.getenv("ALLOWED_ORIGINS", "*")
origins = [o.strip() for o in origins_env.split(",")] if origins_env != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(crowd.router)
app.include_router(events.router)
app.include_router(simulation.router)


@app.get("/")
def root():
    return {
        "app": "CrowdVibe Backend",
        "status": "online",
        "scenario": simulator.scenario,
        "docs": "/docs",
    }


@app.websocket("/ws/crowd")
async def websocket_crowd_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        # Send immediate initial snapshot upon connection
        attendees = simulator.get_attendees()
        snapshot = process_crowd_telemetry(attendees, simulator.scenario, {})
        await websocket.send_text(snapshot.model_dump_json())

        while True:
            # Wait for client messages (e.g. ping/heartbeat)
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        manager.disconnect(websocket)
