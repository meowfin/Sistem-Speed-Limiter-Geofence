import { Navigate, useLocation } from 'react-router-dom';

export const getDashboardPathByRole = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'operator') return '/operator/dashboard';
  return '/login';
};

export default function ProtectedRoute({ auth, allowedRoles = [], children }) {
  const location = useLocation();

  if (auth.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <div className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-4 text-sm">
          Memverifikasi sesi login...
        </div>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(auth.role)) {
    return <Navigate to={getDashboardPathByRole(auth.role)} replace />;
  }

  return children;
}