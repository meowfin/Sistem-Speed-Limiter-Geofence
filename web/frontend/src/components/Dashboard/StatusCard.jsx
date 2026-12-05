const TONE = {
  ok: 'text-emerald-400',
  warn: 'text-amber-400',
  bad: 'text-rose-400',
  neutral: 'text-slate-100',
};

export default function StatusCard({ title, value, unit, tone = 'neutral' }) {
  return (
    <div className="app-surface border p-4 shadow-sm">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-400">{title}</div>
      <div className={`mt-1 text-2xl font-bold ${TONE[tone] ?? TONE.neutral}`}>
        {value ?? '-'}
        {unit && value != null && <span className="ml-1 text-sm font-normal text-slate-400">{unit}</span>}
      </div>
    </div>
  );
}