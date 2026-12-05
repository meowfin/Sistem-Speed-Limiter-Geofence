import { Navigate } from 'react-router-dom';
import { getDashboardPathByRole } from './ProtectedRoute';

export default function RoleRedirect({ auth }) {
  if (auth.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <div className="rounded-xl border border-slate-800 bg-slate-900 px-5 py-4 text-sm">
          Memuat sesi pengguna...
        </div>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardPathByRole(auth.role)} replace />;
}