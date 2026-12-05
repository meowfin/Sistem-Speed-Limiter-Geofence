import Navbar from '../components/Layout/Navbar';
import Sidebar from '../components/Layout/Sidebar';

const OPERATOR_LINKS = [
  ['#ringkasan', 'Ringkasan'],
  ['#pid-control', 'Kontrol PID & Sesi'],
  ['#peta', 'Peta Geofence'],
  ['#grafik', 'Grafik'],
  ['#scm-qr', 'Paket QR'],
  ['#riwayat-csv', 'Riwayat CSV'],
  ['#aktivitas', 'Riwayat aktivitas'],
];

export default function OperatorLayout({ connection, latest, user, onLogout, children }) {
  return (
    <div className="app-shell" data-role-theme="operator">
      <Navbar
        connection={connection}
        latest={latest}
        user={user}
        onLogout={onLogout}
        roleLabel="Operator"
      />
      <div className="flex">
        <Sidebar links={OPERATOR_LINKS} />
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}