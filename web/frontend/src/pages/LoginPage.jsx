import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { getDashboardPathByRole } from '../components/Auth/ProtectedRoute';

export default function LoginPage({ auth }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!auth.loading && auth.isAuthenticated) {
    return <Navigate to={getDashboardPathByRole(auth.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const loggedInUser = await auth.login({ email, password });
      navigate(getDashboardPathByRole(loggedInUser?.role), { replace: true });
    } catch {
      // Pesan error sudah ditangani di auth.error
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            Smart Logistic Tracker
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">Login Dashboard</h1>
          <p className="mt-1 text-xs text-slate-400">
            Masuk menggunakan akun Admin atau Operator yang terdaftar.
          </p>
        </div>

        {auth.error && (
          <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-2.5 text-xs text-rose-200">
            {auth.error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300">Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@logistics.local"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={auth.submitting}
            className="w-full rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {auth.submitting ? 'Memproses login...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
}