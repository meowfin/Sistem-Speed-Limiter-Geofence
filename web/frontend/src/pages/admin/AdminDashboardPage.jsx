import useTelemetry from '../../hooks/useTelemetry';
import useMqttCommand from '../../hooks/useMqttCommand';
import AdminLayout from '../../layouts/AdminLayout';
import TelemetryOverview from '../../components/Dashboard/TelemetryOverview';

export default function AdminDashboardPage({ auth }) {
  const t = useTelemetry(auth.isAuthenticated);
  const cmd = useMqttCommand(t.refreshActivities);

  return (
    <AdminLayout
      connection={t.connection}
      latest={t.latest}
      user={auth.user}
      onLogout={auth.logout}
    >
      <TelemetryOverview t={t} cmd={cmd} showPidControl={false} showLockControl={false} />
    </AdminLayout>
  );
}