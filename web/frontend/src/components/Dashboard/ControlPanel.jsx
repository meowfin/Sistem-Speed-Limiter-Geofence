export default function ControlPanel({ latest, cmd }) {
  const lock = latest?.lock;
  const arrived = !!latest?.arrived;
  const btn =
    'rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40';

  const handleAction = (fn) => {
    if (typeof cmd?.send === 'function') {
      cmd.send(fn);
    } else if (fn === 'LOCK' && typeof cmd?.lock === 'function') {
      cmd.lock();
    } else if (fn === 'UNLOCK' && typeof cmd?.unlock === 'function') {
      cmd.unlock();
    }
  };

  return (
    <div className="app-surface border p-4 shadow-sm">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-400">Kontrol Lock Kargo</div>
      <div className="mt-1 text-sm text-slate-200">
        Status:{' '}
        <b className={lock === 'LOCKED' ? 'text-emerald-400' : 'text-amber-400'}>{lock || '-'}</b>
      </div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={cmd?.sending}
          onClick={() => handleAction('LOCK')}
          className={`${btn} bg-slate-700 hover:bg-slate-600`}
        >
          Kunci
        </button>
        <button
          type="button"
          disabled={cmd?.sending || !arrived}
          onClick={() => handleAction('UNLOCK')}
          className={`${btn} bg-sky-600 hover:bg-sky-500`}
        >
          Buka
        </button>
      </div>
      {!arrived && (
        <p className="mt-2 text-xs text-slate-400">
          Buka hanya bisa setelah kendaraan tiba di tujuan. Firmware menolak UNLOCK sebelum itu.
        </p>
      )}
      {cmd?.message && (
        <p className={`mt-2 text-xs ${cmd.message.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
          {cmd.message.text}
        </p>
      )}
    </div>
  );
}