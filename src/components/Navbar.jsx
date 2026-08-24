import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Calendar, Sun, Moon, Menu, X, GraduationCap, LayoutDashboard } from 'lucide-react';
import ProfileDropdown from './ProfileDropdown';
import NotificationDropdown from './NotificationDropdown';
import { getNotificationReadState } from '../utils/storage';
import { getCurrentUser } from '../utils/auth';

export default function Navbar({ theme, onThemeToggle, addToast }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [readState, setReadState] = useState(getNotificationReadState());

  const user = getCurrentUser();
  const isOrganizer = user?.role === 'organizer';

  function handleNotifRead(id) {
    setReadState((prev) => ({ ...prev, [id]: true }));
  }
  function handleNotifReadAll(ids) {
    setReadState((prev) => {
      const next = { ...prev };
      ids.forEach((id) => { next[id] = true; });
      return next;
    });
  }

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const navLinkCls = (path) => {
    const active = location.pathname === path || location.pathname.startsWith(path + '/');
    return `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      active ? 'bg-white/15 text-white' : 'text-gray-300 hover:text-white hover:bg-white/10'
    }`;
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#05091B] shadow-nav" role="banner">
        <div className="max-w-screen-2xl mx-auto px-4 h-16 flex items-center gap-4">
          {/* Logo */}
          <Link to={isOrganizer ? '/organizer' : '/events'} className="flex items-center gap-2.5 shrink-0" aria-label="CampusHub home">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-white font-bold text-base leading-tight">CampusHub</p>
              <p className="text-gray-400 text-[11px] leading-none">Campus Event Portal</p>
            </div>
          </Link>

          {/* Desktop Nav Links — Student */}
          {!isOrganizer && (
            <nav className="hidden md:flex items-center gap-1 ml-4" aria-label="Main navigation">
              <Link to="/events" className={navLinkCls('/events')}>Events</Link>
              <Link to="/tickets" className={navLinkCls('/tickets')}>My Tickets</Link>
            </nav>
          )}

          {/* Desktop Nav Links — Organizer */}
          {isOrganizer && (
            <nav className="hidden md:flex items-center gap-1 ml-4" aria-label="Organizer navigation">
              <Link to="/organizer" className={navLinkCls('/organizer')}>Dashboard</Link>
              <Link to="/organizer/events" className={navLinkCls('/organizer/events')}>Events</Link>
              <Link to="/organizer/analytics" className={navLinkCls('/organizer/analytics')}>Analytics</Link>
            </nav>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Role badge */}
          <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
            isOrganizer
              ? 'bg-blue-600/20 text-blue-300'
              : 'bg-purple-600/20 text-purple-300'
          }`}>
            {isOrganizer
              ? <><LayoutDashboard className="w-3.5 h-3.5" /> Organizer</>
              : <><GraduationCap className="w-3.5 h-3.5" /> Student</>
            }
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {/* Theme toggle */}
            <button
              onClick={onThemeToggle}
              className="p-2 rounded-xl hover:bg-white/10 transition-colors"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark'
                ? <Sun className="w-5 h-5 text-yellow-300" />
                : <Moon className="w-5 h-5 text-gray-300" />
              }
            </button>

            {/* Notifications */}
            <NotificationDropdown
              isOpen={notifOpen}
              onToggle={() => { setNotifOpen((p) => !p); setProfileOpen(false); }}
              onClose={() => setNotifOpen(false)}
              readState={readState}
              onRead={handleNotifRead}
              onReadAll={handleNotifReadAll}
            />

            {/* Profile + Logout */}
            <ProfileDropdown
              isOpen={profileOpen}
              onToggle={() => { setProfileOpen((p) => !p); setNotifOpen(false); }}
              onClose={() => setProfileOpen(false)}
              addToast={addToast}
            />

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="md:hidden p-2 rounded-xl hover:bg-white/10 transition-colors ml-1"
              aria-label="Toggle mobile menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-white" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute top-16 left-0 right-0 bg-[#05091B] border-t border-white/10 shadow-2xl animate-slide-down">
            <nav className="p-4 flex flex-col gap-1" aria-label="Mobile navigation">
              {!isOrganizer ? (
                <>
                  <MobileNavLink to="/events" label="Events" onClick={() => setMobileOpen(false)} />
                  <MobileNavLink to="/tickets" label="My Tickets" onClick={() => setMobileOpen(false)} />
                  <MobileNavLink to="/profile" label="My Profile" onClick={() => setMobileOpen(false)} />
                </>
              ) : (
                <>
                  <MobileNavLink to="/organizer" label="Dashboard" onClick={() => setMobileOpen(false)} />
                  <MobileNavLink to="/organizer/events" label="Manage Events" onClick={() => setMobileOpen(false)} />
                  <MobileNavLink to="/organizer/create-event" label="Create Event" onClick={() => setMobileOpen(false)} />
                  <MobileNavLink to="/organizer/verify" label="Verify Participant" onClick={() => setMobileOpen(false)} />
                  <MobileNavLink to="/organizer/analytics" label="Analytics" onClick={() => setMobileOpen(false)} />
                </>
              )}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

function MobileNavLink({ to, label, onClick, icon }) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
        active ? 'bg-purple-600 text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
