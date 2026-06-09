import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/', { replace: true });
      return;
    }

    if (requiredRole && role !== requiredRole) {
      // go back to previous page if possible, otherwise redirect to home
      if (window.history.length > 1) navigate(-1);
      else navigate('/', { replace: true });
    }
  }, [token, role, requiredRole, navigate]);

  if (!token) return null;
  if (requiredRole && role !== requiredRole) return null;

  return children;
}

export default ProtectedRoute;
