import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Ticket, LogOut, ChevronDown, LayoutDashboard } from 'lucide-react';
import { logoutUser, getCurrentUser } from '../utils/auth';

export default function ProfileDropdown({ isOpen, onToggle, onClose, addToast }) {
  const navigate = useNavigate();
  const ref = useRef(null);
  const user = getCurrentUser();

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  function handleNav(path) {
    navigate(path);
    onClose();
  }

  function handleLogout() {
    logoutUser();
    onClose();
    if (addToast) {
      addToast({ type: 'info', title: 'Logged Out', message: 'You have been signed out successfully.' });
    }
    // Small delay so toast shows before redirect
    setTimeout(() => navigate('/login', { replace: true }), 300);
  }

  const displayName = user?.name || 'User';
  const displayEmail = user?.email || '';
  const initial = displayName[0]?.toUpperCase() || 'U';
  const isStudent = user?.role === 'student';

  const menuItems = isStudent
    ? [
        { icon: User, label: 'My Profile', path: '/profile' },
        { icon: Ticket, label: 'My Tickets', path: '/tickets' },
      ]
    : [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/organizer' },
      ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={onToggle}
        className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-white/10 transition-colors"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Profile menu"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
          {initial}
        </div>
        <div className="hidden sm:block text-left">
          <p className="text-white text-sm font-semibold leading-tight">{displayName}</p>
          <p className="text-gray-400 text-xs capitalize">{user?.role || 'User'}</p>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 py-1.5 z-50 animate-fade-in"
          role="menu"
        >
          {/* User info header */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{displayName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{displayEmail}</p>
              </div>
            </div>
            <span className={`mt-2 inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${
              isStudent
                ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            }`}>
              {isStudent ? '🎓 Student' : '🏢 Organizer'}
            </span>
          </div>

          {/* Nav items */}
          {menuItems.map(({ icon: Icon, label, path }) => (
            <button
              key={label}
              onClick={() => handleNav(path)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              role="menuitem"
            >
              <Icon className="w-4 h-4 text-gray-400" />
              {label}
            </button>
          ))}

          {/* Logout */}
          <div className="border-t border-gray-100 dark:border-gray-800 mt-1 pt-1">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors rounded-b-2xl"
              role="menuitem"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
