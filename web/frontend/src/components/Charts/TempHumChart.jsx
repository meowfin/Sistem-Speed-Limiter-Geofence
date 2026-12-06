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

export default function TempHumChart({ data = [] }) {
  const rows = data.map((d) => ({
    time: formatDate(d.recorded_at || d.created_at),
    temperature: Number(d.temperature ?? 0),
    humidity: Number(d.humidity ?? 0),
  }));

  return (
    <div className="app-surface border p-4 shadow-sm">
      <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-300">
        Suhu dan Kelembapan (DHT22)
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
              dataKey="humidity"
              name="Kelembapan (%)"
              stroke="#38bdf8"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="temperature"
              name="Suhu (°C)"
              stroke="#fb7185"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}