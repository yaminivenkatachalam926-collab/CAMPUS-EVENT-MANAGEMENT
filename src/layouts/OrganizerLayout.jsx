import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, PlusCircle, QrCode, BarChart3,
  GraduationCap, ChevronRight, Menu, X
} from 'lucide-react';
import Navbar from '../components/Navbar';

const NAV_ITEMS = [
  { path: '/organizer', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/organizer/events', icon: Calendar, label: 'Events' },
  { path: '/organizer/create-event', icon: PlusCircle, label: 'Create Event' },
  { path: '/organizer/verify', icon: QrCode, label: 'Verify Participant' },
  { path: '/organizer/analytics', icon: BarChart3, label: 'Analytics' },
];

export default function OrganizerLayout({ theme, onThemeToggle, addToast }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function isActive(item) {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar theme={theme} onThemeToggle={onThemeToggle} addToast={addToast} />

      <div className="pt-16 flex">
        {/* Sidebar overlay (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Organizer Sidebar */}
        <aside
          className={`fixed top-16 left-0 bottom-0 z-30 w-56 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-transform duration-300 lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
          aria-label="Organizer navigation"
        >
          <div className="p-4">
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-3 mb-6">
              <p className="text-xs text-purple-600 dark:text-purple-400 font-semibold uppercase tracking-wide">Organizer Panel</p>
            </div>

            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                    }`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    {item.label}
                    {active && <ChevronRight className="w-4 h-4 ml-auto" />}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-4">
              <button
                onClick={() => navigate('/events')}
                className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
              >
                <GraduationCap className="w-4 h-4" />
                Student View
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile sidebar toggle */}
        <button
          onClick={() => setSidebarOpen((p) => !p)}
          className="fixed bottom-4 left-4 z-40 lg:hidden w-12 h-12 bg-purple-600 text-white rounded-full shadow-lg flex items-center justify-center"
          aria-label="Toggle organizer sidebar"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Main content */}
        <main className="flex-1 lg:ml-56 min-h-screen">
          <div className="max-w-6xl mx-auto px-4 py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
