import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import formatDate from '../../utils/formatDate';

export default function RpmChart({ data = [] }) {
  const rows = data.map((d) => ({
    time: formatDate(d.recorded_at || d.created_at),
    rpm: Number(d.rpm ?? 0),
    setpoint: Number(d.setpoint_rpm ?? 145),
  }));

  return (
    <div className="app-surface border p-4 shadow-sm">
      <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-300">
        Respons Kontrol PID: RPM Aktual vs Setpoint
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e325c" />
            <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#070e1d',
                borderColor: '#28427a',
                color: '#f1f5f9',
                borderRadius: '0.5rem',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }} />
            <Line
              type="monotone"
              dataKey="rpm"
              name="RPM Aktual"
              stroke="#38bdf8"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="setpoint"
              name="Setpoint RPM"
              stroke="#f97316"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}