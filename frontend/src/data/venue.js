// CrowdVibe Venue Layout & Facility Definitions (Matching Logo & Semantic Color System)

export const VENUE_FACILITIES = [
  { id: 'main_stage', name: 'Main Stage', type: 'stage', x: 50, y: 20, icon: 'Music', capacity: 600, color: '#8b5cf6', badgeBg: 'rgba(139, 92, 246, 0.95)', border: '#a78bfa' },
  { id: 'entrance', name: 'Main Entrance', type: 'entrance', x: 50, y: 95, icon: 'LogIn', capacity: 300, color: '#3b82f6', badgeBg: 'rgba(59, 130, 246, 0.95)', border: '#60a5fa' },
  { id: 'food_a', name: 'Food Court A', type: 'food', x: 15, y: 50, icon: 'Utensils', capacity: 200, color: '#f59e0b', badgeBg: 'rgba(245, 158, 11, 0.95)', border: '#fbbf24' },
  { id: 'food_b', name: 'Food Court B', type: 'food', x: 85, y: 50, icon: 'Utensils', capacity: 200, color: '#10b981', badgeBg: 'rgba(16, 185, 129, 0.95)', border: '#34d399' },
  { id: 'restroom_l', name: 'West Restrooms', type: 'restroom', x: 10, y: 30, icon: 'Bath', capacity: 80, color: '#0284c7', badgeBg: 'rgba(2, 132, 199, 0.95)', border: '#38bdf8' },
  { id: 'restroom_r', name: 'East Restrooms', type: 'restroom', x: 90, y: 30, icon: 'Bath', capacity: 80, color: '#0284c7', badgeBg: 'rgba(2, 132, 199, 0.95)', border: '#38bdf8' },
  { id: 'merch', name: 'Merchandise Booth', type: 'merch', x: 30, y: 75, icon: 'ShoppingBag', capacity: 150, color: '#a855f7', badgeBg: 'rgba(168, 85, 247, 0.95)', border: '#c084fc' },
  { id: 'medical', name: 'Medical Center', type: 'medical', x: 70, y: 75, icon: 'Cross', capacity: 50, color: '#f43f5e', badgeBg: 'rgba(244, 63, 94, 0.95)', border: '#fb7185' },
  { id: 'vip', name: 'VIP Lounge', type: 'vip', x: 50, y: 38, icon: 'Crown', capacity: 120, color: '#eab308', badgeBg: 'rgba(234, 179, 8, 0.95)', border: '#facc15' },
  { id: 'north_exit', name: 'North Exit', type: 'exit', x: 50, y: 5, icon: 'LogOut', capacity: 200, color: '#10b981', badgeBg: 'rgba(16, 185, 129, 0.95)', border: '#34d399' },
  { id: 'east_exit', name: 'East Exit', type: 'exit', x: 95, y: 50, icon: 'LogOut', capacity: 200, color: '#10b981', badgeBg: 'rgba(16, 185, 129, 0.95)', border: '#34d399' },
];

export const VENUE_ZONES = [
  { id: 'main_stage', name: 'Main Stage Zone', x: 50, y: 20, rx: 20, ry: 15 },
  { id: 'open_area', name: 'Central Courtyard', x: 50, y: 60, rx: 25, ry: 18 },
  { id: 'food_a', name: 'Food Court A Zone', x: 15, y: 50, rx: 10, ry: 8 },
  { id: 'food_b', name: 'Food Court B Zone', x: 85, y: 50, rx: 10, ry: 8 },
  { id: 'merch', name: 'Merch Zone', x: 30, y: 75, rx: 10, ry: 6 },
  { id: 'medical', name: 'Medical Zone', x: 70, y: 75, rx: 8, ry: 6 },
];

// Helper to calculate mock safe route coordinates between start and target
export function calculateSmartRoute(startPos, targetFacility, isEmergency = false) {
  const start = startPos || { x: 50, y: 85 };
  const target = VENUE_FACILITIES.find(f => f.id === targetFacility) || VENUE_FACILITIES[0];

  if (isEmergency) {
    const exit = VENUE_FACILITIES.find(f => f.id === 'north_exit');
    return [
      [start.y, start.x],
      [65, start.x < 50 ? 20 : 80],
      [35, start.x < 50 ? 20 : 80],
      [exit.y, exit.x]
    ];
  }

  const midX = (start.x + target.x) / 2 + (start.x > 50 ? 12 : -12);
  const midY = (start.y + target.y) / 2;

  return [
    [start.y, start.x],
    [midY, midX],
    [target.y, target.x]
  ];
}
