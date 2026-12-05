import Navbar from '../components/Layout/Navbar';
import Sidebar from '../components/Layout/Sidebar';

const ADMIN_LINKS = [
  ['#ringkasan', 'Ringkasan'],
  ['#grafik', 'Grafik'],
  ['#peta', 'Peta Geofence'],
  ['#scm-qr', 'Paket QR'],
  ['#riwayat-csv', 'Riwayat CSV'],
  ['#aktivitas', 'Riwayat aktivitas'],
];

export default function AdminLayout({ connection, latest, user, onLogout, children }) {
  return (
    <div className="app-shell" data-role-theme="admin">
      <Navbar
        connection={connection}
        latest={latest}
        user={user}
        onLogout={onLogout}
        roleLabel="Admin"
      />
      <div className="flex">
        <Sidebar links={ADMIN_LINKS} />
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}