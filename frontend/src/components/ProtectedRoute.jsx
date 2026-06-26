import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

/**
 * ProtectedRoute Component
 * Reengineered from: func.php checkUser() which redirected unauthenticated users
 * to the login page via kickUser() → window.location.
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, token } = useAuthStore();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Role-based access: if requiredRole specified, check user role
  if (requiredRole && user.role !== requiredRole) {
    // Admin can access everything; teamlead can access non-admin routes
    if (requiredRole === 'admin' && user.role !== 'admin') {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
