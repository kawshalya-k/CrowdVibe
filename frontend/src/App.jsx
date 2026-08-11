import React, { useState, useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { EventProvider, useEvents } from './context/EventContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import EventDiscovery from './pages/EventDiscovery';
import EventOverview from './pages/EventOverview';
import AttendeeView from './pages/AttendeeView';
import OrganizerDashboard from './pages/OrganizerDashboard';
import AppHeader from './components/layout/AppHeader';
import DemoPanel from './components/ui/DemoPanel';
import { useCrowdWebSocket } from './hooks/useCrowdWebSocket';

// ── Navigation depth map: higher number = "deeper" in the flow ──
const VIEW_DEPTH = {
  landing: 0,
  auth: 1,
  discovery: 2,
  overview: 3,
  attendee_live: 4,
  organizer: 2,
};

// ── Animated View Wrapper ────────────────────────────────────────
function AnimatedView({ animClass, children, viewKey }) {
  return (
    <div key={viewKey} className={animClass} style={{ width: '100%' }}>
      {children}
    </div>
  );
}

function MainAppContent() {
  const { user, isAuthenticated } = useAuth();
  const { selectedEvent, setSelectedEvent } = useEvents();
  const { snapshot, status: wsStatus, changeScenario, activeScenario } = useCrowdWebSocket();

  // Navigation states: 'landing' | 'auth' | 'discovery' | 'overview' | 'attendee_live' | 'organizer'
  const [currentView, setCurrentView] = useState('landing');
  const [animClass, setAnimClass] = useState('page-transition');
  const prevViewRef = useRef('landing');

  const navigateTo = (nextView) => {
    const prevDepth = VIEW_DEPTH[prevViewRef.current] ?? 0;
    const nextDepth = VIEW_DEPTH[nextView] ?? 0;

    if (nextDepth > prevDepth) {
      setAnimClass('page-slide-right');
    } else if (nextDepth < prevDepth) {
      setAnimClass('page-slide-left');
    } else {
      setAnimClass('page-transition');
    }

    prevViewRef.current = nextView;
    setCurrentView(nextView);
  };

  // Sync role view when user logs in or redirect to landing on logout
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'organizer') {
        navigateTo('organizer');
      } else {
        navigateTo('discovery');
      }
    } else if (!isAuthenticated && currentView !== 'auth' && currentView !== 'landing') {
      navigateTo('landing');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.role]);

  const handleSelectEventFromDiscovery = (evt) => {
    setSelectedEvent(evt);
    navigateTo('overview');
  };

  const handleJoinEventFromOverview = (evt) => {
    setSelectedEvent(evt);
    navigateTo('attendee_live');
  };

  // ── Auth page ────────────────────────────────────────────────
  if (currentView === 'auth') {
    return (
      <AnimatedView animClass="page-scale-up" viewKey="auth">
        <AuthPage onBackToLanding={() => navigateTo('landing')} />
      </AnimatedView>
    );
  }

  // ── Landing page ─────────────────────────────────────────────
  if (currentView === 'landing') {
    return (
      <AnimatedView animClass="page-transition" viewKey="landing">
        <LandingPage
          onExploreEvents={() => {
            if (isAuthenticated) { navigateTo('discovery'); }
            else { navigateTo('auth'); }
          }}
          onOrganizerAccess={() => {
            if (isAuthenticated) { navigateTo('organizer'); }
            else { navigateTo('auth'); }
          }}
        />
      </AnimatedView>
    );
  }

  // ── Authenticated layout ──────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans antialiased">
      {/* Unified Top Header */}
      <div className={currentView === 'attendee_live' ? 'hidden md:block' : ''}>
        <AppHeader
          wsStatus={wsStatus}
          activeScenario={activeScenario}
          onNavigateHome={() => navigateTo('landing')}
        />
      </div>

      {/* Dynamic View Container */}
      <div className="flex-1 overflow-hidden">
        {currentView === 'discovery' && (
          <AnimatedView animClass={animClass} viewKey="discovery">
            <EventDiscovery
              onSelectEvent={handleSelectEventFromDiscovery}
              onBackToLanding={() => navigateTo('landing')}
            />
          </AnimatedView>
        )}

        {currentView === 'overview' && (
          <AnimatedView animClass={animClass} viewKey="overview">
            <EventOverview
              event={selectedEvent}
              onJoinEvent={handleJoinEventFromOverview}
              onBackToDiscovery={() => navigateTo('discovery')}
            />
          </AnimatedView>
        )}

        {currentView === 'attendee_live' && (
          <AnimatedView animClass={animClass} viewKey="attendee_live">
            <AttendeeView
              snapshot={snapshot}
              onBackToDiscovery={() => navigateTo('discovery')}
            />
          </AnimatedView>
        )}

        {currentView === 'organizer' && (
          <AnimatedView animClass={animClass} viewKey="organizer">
            <OrganizerDashboard
              snapshot={snapshot}
              wsStatus={wsStatus}
            />
          </AnimatedView>
        )}
      </div>

      {/* Floating Demo Control Panel */}
      <DemoPanel
        activeScenario={activeScenario}
        onTriggerScenario={changeScenario}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <EventProvider>
        <MainAppContent />
      </EventProvider>
    </AuthProvider>
  );
}
