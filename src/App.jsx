import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Layouts
import StudentLayout from './layouts/StudentLayout';
import OrganizerLayout from './layouts/OrganizerLayout';

// Auth pages (public)
import Login from './pages/Login';
import Register from './pages/Register';

// Student pages
import Events from './pages/Events';
import EventDetails from './pages/EventDetails';
import MyTickets from './pages/MyTickets';
import Profile from './pages/Profile';

// Organizer pages
import OrganizerDashboard from './pages/OrganizerDashboard';
import OrganizerEvents from './pages/OrganizerEvents';
import CreateEvent from './pages/CreateEvent';
import VerifyParticipant from './pages/VerifyParticipant';
import Analytics from './pages/Analytics';

// Components
import { Toast, useToast } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';

// Utils
import { getTheme, setTheme as setThemeStorage } from './utils/storage';
import { getCurrentUser } from './utils/auth';

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4 bg-gray-50 dark:bg-gray-950">
      <div className="text-7xl mb-4">🎓</div>
      <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">404 – Page Not Found</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">The page you're looking for doesn't exist.</p>
      <a href="/login" className="btn-primary">Go to Login</a>
    </div>
  );
}

function AuthGuard({ children }) {
  const user = getCurrentUser();
  if (user) {
    return <Navigate to={user.role === 'organizer' ? '/organizer' : '/events'} replace />;
  }
  return children;
}

function AppRoutes({ toggleTheme, theme, addToast }) {
  return (
    <Routes>
      {/* Root */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Public */}
      <Route path="/login" element={<AuthGuard><Login addToast={addToast} onThemeToggle={toggleTheme} theme={theme} /></AuthGuard>} />
      <Route path="/register" element={<AuthGuard><Register addToast={addToast} onThemeToggle={toggleTheme} theme={theme} /></AuthGuard>} />

      {/* Student — guard then layout then pages */}
      <Route element={<ProtectedRoute requiredRole="student" />}>
        <Route element={<StudentLayout onThemeToggle={toggleTheme} theme={theme} addToast={addToast} />}>
          <Route path="/events" element={<Events addToast={addToast} />} />
          <Route path="/event/:id" element={<EventDetails addToast={addToast} />} />
          <Route path="/tickets" element={<MyTickets />} />
          <Route path="/profile" element={<Profile addToast={addToast} />} />
        </Route>
      </Route>

      {/* Organizer — guard then layout then pages */}
      <Route element={<ProtectedRoute requiredRole="organizer" />}>
        <Route element={<OrganizerLayout onThemeToggle={toggleTheme} theme={theme} addToast={addToast} />}>
          <Route path="/organizer" element={<OrganizerDashboard addToast={addToast} />} />
          <Route path="/organizer/events" element={<OrganizerEvents addToast={addToast} />} />
          <Route path="/organizer/create-event" element={<CreateEvent addToast={addToast} />} />
          <Route path="/organizer/edit-event/:id" element={<CreateEvent addToast={addToast} />} />
          <Route path="/organizer/verify" element={<VerifyParticipant addToast={addToast} />} />
          <Route path="/organizer/analytics" element={<Analytics />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  const { toasts, addToast, removeToast } = useToast();
  const [theme, setTheme] = useState(getTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    setThemeStorage(next);
  }

  return (
    <BrowserRouter>
      <AppRoutes toggleTheme={toggleTheme} theme={theme} addToast={addToast} />
      <Toast toasts={toasts} removeToast={removeToast} />
    </BrowserRouter>
  );
}
