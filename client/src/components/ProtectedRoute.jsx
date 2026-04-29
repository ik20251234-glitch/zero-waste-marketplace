import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute() {
  const { user, booting } = useAuth();

  if (booting) return <div className="p-6 text-center font-semibold">Loading session...</div>;
  return user ? <Outlet /> : <Navigate to="/" replace />;
}
