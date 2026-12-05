import ConnectionBadge from '../Dashboard/ConnectionBadge';

export default function Navbar({ connection, latest, user, onLogout, roleLabel = '' }) {
  return (
    <header className="app-surface sticky top-0 z-[1100] flex items-center justify-between gap-3 rounded-none border-x-0 border-t-0 px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-slate-100">Speed Limiter Geofence</h1>
            {roleLabel && (
              <span className="rounded-full border border-sky-500/40 bg-sky-950/70 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-300">
                {roleLabel}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Dashboard monitoring · {latest?.vehicle_id || 'TRUCK-01'}
            {user?.name ? ` · ${user.name}` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ConnectionBadge state={connection} latest={latest} />
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            Logout
          </button>
        )}
      </div>
    </header>
  );
}