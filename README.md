# CrowdVibe

### AI-Powered Real-Time Crowd Management & Event Optimization Platform

> *"Smarter Crowds. Safer Events."*

[![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square)](https://fastapi.tiangolo.com/)
[![Frontend](https://img.shields.io/badge/Frontend-React_18_%2B_Vite-61DAFB?style=flat-square)](https://reactjs.org/)
[![AI](https://img.shields.io/badge/AI-DBSCAN_Clustering-ff69b4?style=flat-square)](https://scikit-learn.org/)
[![RealTime](https://img.shields.io/badge/RealTime-WebSocket_Stream-000000?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
---

## Table of Contents

1. [Overview](#1-overview)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Getting Started](#4-getting-started)
   - [Prerequisites](#prerequisites)
   - [Backend Setup](#backend-setup)
   - [Frontend Setup](#frontend-setup)
5. [User Guide](#5-user-guide)
   - [Organizer Guide](#organizer-guide)
   - [Attendee Guide](#attendee-guide)
6. [Demo Walkthrough](#6-demo-walkthrough)

---

## 1. Overview

Large public events, music festivals, and sports stadiums frequently suffer from dangerous crowd bottlenecks, long queue times, and delayed emergency responses. Traditional crowd management relies on **reactive monitoring** — security personnel reacting only *after* overcrowding has occurred.

**CrowdVibe** transforms crowd management from reactive monitoring into **proactive crowd intelligence**. By ingesting real-time location telemetry from attendee devices, CrowdVibe executes **DBSCAN spatial machine learning** to predict congestion risks before they develop, automatically dispatching smart walking routes to attendees and actionable dispatch recommendations to event organizers.

---

## 2. System Architecture

CrowdVibe follows an end-to-end real-time pipeline: attendee telemetry is simulated, clustered by an AI engine, and streamed live to both an Organizer Command Center and an Attendee Companion Portal.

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

## 3. Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 18 + Vite** | Ultra-fast HMR and smooth state transitions |
| **Tailwind CSS** | Custom 2026 Space Navy design system & glassmorphic tokens |
| **React Leaflet** | Canvas GIS engine rendering density heatmaps & DBSCAN cluster circles |
| **Recharts** | Real-time area density graphs over time & zone utilization bars |
| **Lucide React** | Modern visual icon set |
| **WebSocket Client** | Auto-reconnect with client-side physics fallback |

### Backend & AI Processing
| Technology | Purpose |
|---|---|
| **Python 3.10+ / FastAPI** | Async ASGI framework |
| **DBSCAN (Scikit-Learn)** | Unsupervised spatial clustering — groups coordinates within `eps=8.0` without requiring pre-specified cluster counts |
| **NumPy & Pandas** | Vectorized physics loop updating 500 attendee positions per second |
| **WebSockets & Pydantic v2** | Structured 1Hz snapshot streaming |

---

## 4. Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+ and pip

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Once both servers are running, open **`http://localhost:5173`** in your browser.

---

## 5. User Guide

### Organizer Guide
1. **Login** — Go to `/auth` → click **"Organizer"** quick login.
2. **Event Switcher** — Select an active managed event (*Summer Music Festival 2026*, *National Athletics Championship*) from the header dropdown.
3. **Sub-Nav Tabs**:
   - **Live Overview** — KPI cards, interactive Leaflet heatmap, DBSCAN cluster boundary circles, AI Insights, and Actionable Recommendations.
   - **Crowd Analytics** — Density trends over time and zone utilization percentages.
   - **Security Operations** — Radial Risk Index meter (0–100), active incident cards, and emergency evacuation paths.
   - **Manage Events** — Fill out the **"Create New Event"** form (Title, Category, Venue Capacity, Image) and toggle event status (`Live` vs `Published`).

### Attendee Guide
1. **Login** — Go to `/auth` → click **"Attendee"** quick login.
2. **Event Discovery Grid** — Browse published event cards showing live crowd badges (`Normal`, `Moderate`, `High`), location, date, and attendee count.
3. **Event Overview** — Click **"View Event Details"** to see event banner, capacity, description, and venue layout preview.
4. **Join Event Experience** — Click **"Enter Live Event Experience"** to open the live companion app.
5. **Smart Safe Routing** — Select a destination (*Food Court B* vs *Food Court A*) to receive an AI walking route bypassing crowded stage bottlenecks.
6. **Emergency Alerts & Rewards** — Receive push notifications near critical zones and earn +50 pts for following recommended safe paths.

---

## 6. Demo Walkthrough

Follow these steps to demonstrate the complete end-to-end functionality during judging:

1. **Create & Publish Event** — Log in as Organizer → **"Manage Events"** → **"Create New Event"** (e.g. *HackElite Grand Finale*) → **"Publish & Activate Event"**.
2. **Attendee Event Discovery** — Log in as Attendee → observe *HackElite Grand Finale* in the Discovery grid → **"View Event Details"** → **"Enter Live Event Experience"**.
3. **Observe Normal State** — View the live Leaflet map with 450+ moving attendee dots. Risk Index = LOW (35/100).
4. **Trigger "Crowd Buildup"** — Open the floating **Demo Control Panel** (bottom right) → **"Crowd Buildup"**. Watch attendees swarm the Main Stage as Risk shifts to MEDIUM (54/100).
5. **Trigger "Stage Congestion"** — Click **"Stage Congestion"**. DBSCAN draws red cluster circles around the Main Stage; queue warnings trigger (*Food Court A: 18 min wait vs. Food Court B: 6 min wait*), and the AI recommends Food Court B.
6. **Trigger "Emergency Scenario"** — Click **"Emergency Scenario"**. Risk Index spikes to **92/100 (CRITICAL)**, a red emergency banner appears, and a green evacuation polyline highlights the North Exit.
7. **Reset Simulation** — Click **"Reset Simulation"** to safely return the system to its initial baseline.

---


