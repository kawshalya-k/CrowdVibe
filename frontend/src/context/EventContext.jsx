import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchEventInfo } from '../services/api';

const EventContext = createContext();

export function EventProvider({ children }) {
  const [events, setEvents] = useState([
    {
      event_id: "evt-summer-fest-2026",
      organizer_id: "org-101",
      name: "Summer Music Festival 2026",
      category: "Music",
      location: "Colombo Ocean Arena, Sri Lanka",
      date: "Aug 22 - Aug 24, 2026",
      description: "Sri Lanka's premier 3-day outdoor electronic & live music festival featuring 30+ international and local artists.",
      total_capacity: 3000,
      attendee_count: 1240,
      status: "LIVE",
      crowd_status: "Normal",
      image_url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80",
    },
    {
      event_id: "evt-sports-championship",
      organizer_id: "org-101",
      name: "National Athletics Championship",
      category: "Sports",
      location: "Bogambara Stadium, Kandy",
      date: "Sep 05, 2026",
      description: "Annual track and field championship bringing together top athletes across 18 competitive sports categories.",
      total_capacity: 5000,
      attendee_count: 3420,
      status: "PUBLISHED",
      crowd_status: "Moderate",
      image_url: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80",
    },
    {
      event_id: "evt-techexpo-2026",
      organizer_id: "org-102",
      name: "TechEXPO & AI Summit 2026",
      category: "Conference",
      location: "Galle International Convention Centre",
      date: "Oct 12, 2026",
      description: "The largest artificial intelligence, robotics, and startup innovation expo in South Asia.",
      total_capacity: 2000,
      attendee_count: 850,
      status: "PUBLISHED",
      crowd_status: "Normal",
      image_url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
    }
  ]);

  const [selectedEvent, setSelectedEvent] = useState(events[0]);

  // Create event function
  const createEvent = (eventData) => {
    const newEvent = {
      event_id: "evt-" + Math.random().toString(36).substr(2, 8),
      organizer_id: "org-101",
      name: eventData.name,
      category: eventData.category || "Music",
      location: eventData.location,
      date: eventData.date,
      description: eventData.description,
      total_capacity: parseInt(eventData.total_capacity) || 2000,
      attendee_count: 0,
      status: "PUBLISHED",
      crowd_status: "Normal",
      image_url: eventData.image_url || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80",
    };
    setEvents((prev) => [newEvent, ...prev]);
    return newEvent;
  };

  const updateEventStatus = (eventId, newStatus) => {
    setEvents((prev) =>
      prev.map((e) => (e.event_id === eventId ? { ...e, status: newStatus } : e))
    );
    if (selectedEvent && selectedEvent.event_id === eventId) {
      setSelectedEvent((prev) => ({ ...prev, status: newStatus }));
    }
  };

  return (
    <EventContext.Provider
      value={{
        events,
        selectedEvent,
        setSelectedEvent,
        createEvent,
        updateEventStatus,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}

export function useEvents() {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
}
