import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const fetchEventInfo = async () => {
  try {
    const res = await api.get('/events');
    return res.data;
  } catch (err) {
    console.warn('[API] Event info fetch failed, returning mock fallback');
    return {
      name: 'HackElite 3.0 Music Festival',
      venue_name: 'CrowdVibe Arena',
      total_capacity: 3000,
    };
  }
};

export const fetchCrowdSnapshot = async () => {
  try {
    const res = await api.get('/crowd');
    return res.data;
  } catch (err) {
    console.warn('[API] Crowd snapshot fetch failed, returning fallback');
    return null;
  }
};

export const fetchAnalytics = async () => {
  try {
    const res = await api.get('/crowd/analytics');
    return res.data;
  } catch (err) {
    console.warn('[API] Analytics fetch failed');
    return null;
  }
};

export const triggerScenario = async (scenario) => {
  try {
    const res = await api.post('/simulation/scenario', { scenario });
    return res.data;
  } catch (err) {
    console.error('[API] Scenario trigger failed:', err);
    throw err;
  }
};

export const resetSimulation = async () => {
  try {
    const res = await api.post('/simulation/reset');
    return res.data;
  } catch (err) {
    console.error('[API] Reset simulation failed:', err);
    throw err;
  }
};

export default api;
