import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { getCurrentUser } from '../utils/auth';

/**
 * Route-level guard. Place as the `element` of a parent Route.
 * Child Routes render via <Outlet />.
 */
export default function ProtectedRoute({ requiredRole }) {
  const location = useLocation();
  const user = getCurrentUser();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'organizer' ? '/organizer' : '/events'} replace />;
  }

  return <Outlet />;
}
