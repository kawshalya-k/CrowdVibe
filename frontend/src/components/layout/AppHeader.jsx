import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { LogOut, Clock, Shield, LayoutDashboard, User, ChevronDown, Activity, Home } from 'lucide-react';

export default function AppHeader({ wsStatus, activeScenario, onNavigateHome }) {
  const { user, logout, switchRole } = useAuth();
  const [time, setTime] = React.useState(new Date().toLocaleTimeString());
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const dropdownRef = React.useRef(null);

  React.useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roleConfigs = {
    organizer: { label: 'Organizer Console', icon: LayoutDashboard, badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    attendee: { label: 'Attendee Portal', icon: User, badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  };

  const currentConfig = roleConfigs[user?.role] || roleConfigs.organizer;
  const RoleIcon = currentConfig.icon;

  return (
    <header className="glass-panel sticky top-0 z-50 border-b border-white/10 px-4 md:px-6 py-3 md:py-3.5 flex items-center justify-between select-none">
      {/* Brand & Home */}
      <div className="flex items-center gap-3 md:gap-4">
        <button
          onClick={onNavigateHome}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md">
            <Activity className="w-4 h-4 text-white" />
          </div>
          <span className="hidden sm:inline-block text-lg md:text-xl font-extrabold text-white tracking-tight">
            Crowd<span className="text-purple-400">Vibe</span>
          </span>
        </button>

        {/* Quick Role Switcher Dropdown */}
        {user && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className={`px-2.5 py-1 sm:px-3 sm:py-1 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all ${currentConfig.badge}`}
            >
              <RoleIcon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{currentConfig.label}</span>
              <span className="inline md:hidden">{user?.role === 'organizer' ? 'Organizer' : 'Attendee'}</span>
              <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
            </button>

            {dropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-48 glass-panel rounded-xl border border-white/10 p-1.5 shadow-2xl z-50 animate-scale-up">
                <button
                  onClick={() => {
                    switchRole('organizer');
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${user?.role === 'organizer' ? 'bg-purple-600/30 text-purple-200' : 'text-slate-300 hover:bg-white/5'}`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" /> Organizer Console
                </button>
                <button
                  onClick={() => {
                    switchRole('attendee');
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${user?.role === 'attendee' ? 'bg-emerald-600/30 text-emerald-200' : 'text-slate-300 hover:bg-white/5'}`}
                >
                  <User className="w-3.5 h-3.5" /> Attendee Portal
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right User Controls */}
      <div className="flex items-center gap-3 md:gap-5 text-xs">
        <div className="hidden lg:flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
          <Clock className="w-3.5 h-3.5" />
          <span>{time}</span>
        </div>

        {/* User Profile Badge */}
        {user ? (
          <div className="flex items-center gap-3 pl-3 border-l border-white/10">
            {/* Avatar Circle (Glassmorphic) */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 font-bold text-xs shadow-inner shrink-0">
              {user.name ? user.name[0].toUpperCase() : 'U'}
            </div>

            {/* User Details (Hidden on small screens) */}
            <div className="hidden md:block text-right">
              <div className="font-bold text-slate-100 leading-tight">{user.name}</div>
              <div className="text-[10px] text-slate-400">{user.email}</div>
            </div>

            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 rounded-xl bg-slate-900 border border-white/10 hover:bg-rose-500/20 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-1 text-slate-300 hover:text-white font-semibold"
          >
            <Home className="w-4 h-4" /> Home
          </button>
        )}
      </div>
    </header>
  );
}
