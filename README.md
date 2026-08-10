# CrowdVibe — AI-Powered Real-Time Crowd Management & Event Optimization Platform

> Built for **HackElite 3.0 Round 02** MVP demonstration.
> *"Smarter Crowds. Safer Events."*

![CrowdVibe Banner](https://img.shields.gradient/CrowdVibe-AI_Crowd_Intelligence-indigo)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React_18_--_Vite-61DAFB)](https://reactjs.org/)
[![DBSCAN](https://img.shields.io/badge/AI-DBSCAN_Clustering-ff69b4)](https://scikit-learn.org/)
[![WebSocket](https://img.shields.io/badge/RealTime-WebSocket_Stream-000000)](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)

---

## 1. Executive Summary & Value Proposition

Large public events, music festivals, and sports stadiums frequently suffer from dangerous crowd bottlenecks, long queue times, and delayed emergency responses. Traditional crowd management relies on **reactive monitoring** — security personnel reacting only *after* overcrowding has occurred.

**CrowdVibe** transforms crowd management from reactive monitoring into **proactive crowd intelligence**. By ingesting real-time location telemetry from attendee devices, CrowdVibe executes **DBSCAN spatial machine learning** to predict congestion risks before they develop, automatically dispatching smart walking routes to attendees and actionable dispatch recommendations to event organizers.

---

## 2. System Architecture & End-to-End Data Pipeline

```
 ┌─────────────────────────────────────────────────────────────────────────────┐
 │                         CROWDVIBE SYSTEM ARCHITECTURE                       │
 └─────────────────────────────────────────────────────────────────────────────┘

 [ Event Organizer / Admin ]                   [ Festival Attendees ]
            │                                             │
            ├─────────────── HTTP REST API ───────────────┤
            │                                             │
            ▼                                             ▼
 ┌─────────────────────────────────────────────────────────────────────────────┐
 │                       FASTAPI BACKEND SERVICE (Python 3.10)                │
 │  ┌─────────────────┐   ┌──────────────────┐   ┌──────────────────────────┐ │
 │  │ Event Manager   │   │ User Auth Engine │   │ Venue Grid Configurator  │ │
 │  └────────┬────────┘   └────────┬─────────┘   └────────────┬─────────────┘ │
 └───────────┼─────────────────────┼──────────────────────────┼───────────────┘
             │                     │                          │
             ▼                     ▼                          ▼
 ┌─────────────────────────────────────────────────────────────────────────────┐
 │                      RELATIONAL EVENT & TELEMETRY DATABASE                  │
 │  • Organizers  • Events  • Venues  • Facilities  • Telemetry Logs           │
 └─────────────────────────────────┬───────────────────────────────────────────┘
                                   │
                                   ▼
 ┌─────────────────────────────────────────────────────────────────────────────┐
 │                  ASYNC CROWD TELEMETRY SIMULATOR ENGINE                     │
 │  • Simulates 500 attendee positions per active event (0-100 grid)          │
 │  • Supports 4 scenario modes: NORMAL, BUILDUP, CONGESTION, EMERGENCY       │
 └─────────────────────────────────┬───────────────────────────────────────────┘
                                   │ (Raw x, y coordinates per 1.0s tick)
                                   ▼
 ┌─────────────────────────────────────────────────────────────────────────────┐
 │                     DBSCAN AI CROWD INTELLIGENCE ENGINE                     │
 │  1. DBSCAN Clustering: Groups points within EPS=8.0, min_samples=6          │
 │  2. Density Calculation: Point density per zone area (0.0 – 1.0)           │
 │  3. Risk Assessment: LOW (0-39), MED (40-64), HIGH (65-84), CRITICAL (85-100)│
 │  4. Anomaly Detection: Surge > 30% density spike in 30 seconds               │
 │  5. Rule Generator: Dynamic AI Safety Alerts & Queue Balancing Actions     │
 └─────────────────────────────────┬───────────────────────────────────────────┘
                                   │ (Structured CrowdSnapshot JSON)
                                   ▼
 ┌─────────────────────────────────────────────────────────────────────────────┐
 │                      WEBSOCKET BROADCAST MANAGER (/ws/crowd)                 │
 │  • Pushes 1Hz live snapshot updates to all connected frontend clients        │
 └─────────────────────────────────┬───────────────────────────────────────────┘
                                   │
                                   ▼
 ┌─────────────────────────────────────────────────────────────────────────────┐
 │                       REACT 18 + VITE FRONTEND APP                          │
 │  ┌──────────────────────────┐             ┌──────────────────────────────┐ │
 │  │ Organizer Command Center │             │  Attendee Companion Portal   │ │
 │  │ • Event Management       │             │  • Event Discovery Grid      │ │
 │  │ • Live Heatmap & DBSCAN  │             │  • Event Overview & Join     │ │
 │  │ • Recharts Analytics     │             │  • Smart Safe Routing        │ │
 │  │ • Integrated Security Tab│             │  • Queue Times & Gamification│ │
 │  └──────────────────────────┘             └──────────────────────────────┘ │
 └─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack & Justifications

### Frontend
- **React.js 18** with **Vite** (Ultra-fast HMR and smooth state transitions)
- **Tailwind CSS** (Custom 2026 Space Navy design system & glassmorphic tokens)
- **React Leaflet** (Canvas GIS engine rendering density heatmaps & DBSCAN cluster circles)
- **Recharts** (Real-time area density graphs over time & zone utilization bars)
- **Lucide React** (Modern visual icon set)
- **WebSocket Client** (Auto-reconnect with client-side physics fallback)

### Backend & AI Processing
- **Python 3.10+** & **FastAPI** (Async ASGI framework)
- **DBSCAN (Scikit-Learn)**: Unsupervised spatial clustering algorithm. Groups coordinates within `eps=8.0` without requiring pre-specified cluster counts.
- **NumPy & Pandas**: Vectorized physics loop updating 500 attendee positions per second.
- **WebSockets & Pydantic v2**: Structured 1Hz snapshot streaming.

---

## 4. User Guide

### Organizer Guide
1. **Login**: Go to `/auth` → Click **"Organizer"** quick login.
2. **Event Switcher**: Select an active managed event (*Summer Music Festival 2026*, *National Athletics Championship*) from the header dropdown.
3. **Sub-Nav Tabs**:
   - **Live Overview**: View KPI cards, largest interactive Leaflet heatmap, DBSCAN cluster boundary circles, AI Insights, and Actionable Recommendations.
   - **Crowd Analytics**: View density trends over time and zone utilization percentages.
   - **Security Operations**: Monitor radial Risk Index meter (0-100), active incident cards, and emergency evacuation paths.
   - **Manage Events**: Fill out the **"Create New Event"** form (Title, Category, Venue Capacity, Image) and toggle event status (`Live` vs `Published`).

### Attendee Guide
1. **Login**: Go to `/auth` → Click **"Attendee"** quick login.
2. **Event Discovery Grid**: Arrive on the **Event Discovery Page** displaying published event cards with live crowd badges (`Normal`, `Moderate`, `High`), location, date, and attendee count.
3. **Event Overview**: Click **"View Event Details"** to see event banner, capacity, description, and venue layout preview.
4. **Join Event Experience**: Click **"Enter Live Event Experience"** to open the live companion app.
5. **Smart Safe Routing**: Select a destination (*Food Court B* vs *Food Court A*); receive an AI walking route bypassing crowded stage bottlenecks.
6. **Emergency Alerts & Rewards**: Receive push notifications near critical zones and earn +50 pts for following recommended safe paths.

---

## 5. Competition Judges Demo Guide

To demonstrate the complete end-to-end functionality during judging:

1. **Step 1 — Create & Publish Event**: Log in as Organizer → Click **"Manage Events"** → Click **"Create New Event"** (e.g. *HackElite Grand Finale*) → Click **"Publish & Activate Event"**.
2. **Step 2 — Attendee Event Discovery**: Log in as Attendee → Observe *HackElite Grand Finale* in the Discovery grid → Click **"View Event Details"** → Click **"Enter Live Event Experience"**.
3. **Step 3 — Observe Normal State**: View the live Leaflet map with 450+ moving attendee dots. Risk Index = LOW (35/100).
4. **Step 4 — Trigger "Crowd Buildup"**: Open the floating **Demo Control Panel** in the bottom right → Click **"Crowd Buildup"**. Observe attendees swarming toward the Main Stage, density increasing, and Risk level shifting to MEDIUM (54/100).
5. **Step 5 — Trigger "Stage Congestion"**: Click **"Stage Congestion"**. Observe DBSCAN drawing red cluster circles around the Main Stage, queue warnings triggering (*Food Court A 18m wait vs Food Court B 6m wait*), and AI Pick recommending Food Court B.
6. **Step 6 — Trigger "Emergency Scenario"**: Click **"Emergency Scenario"**. Observe Risk Index spiking to **92/100 (CRITICAL)**, red emergency warning banner popping up, and green evacuation polyline lighting up toward the North Exit.
7. **Step 7 — Reset Simulation**: Click **"Reset Simulation"** to safely return the system to initial baseline.

---

## 6. Installation & Execution Commands

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+ and pip

### Running Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Running Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your web browser.

---

*Developed for HackElite 3.0 Round 02 MVP.*
