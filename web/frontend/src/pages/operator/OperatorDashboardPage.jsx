import useTelemetry from '../../hooks/useTelemetry';
import useMqttCommand from '../../hooks/useMqttCommand';
import OperatorLayout from '../../layouts/OperatorLayout';
import TelemetryOverview from '../../components/Dashboard/TelemetryOverview';

export default function OperatorDashboardPage({ auth }) {
  const t = useTelemetry(auth.isAuthenticated);
  const cmd = useMqttCommand(t.refreshActivities);

  return (
    <OperatorLayout
      connection={t.connection}
      latest={t.latest}
      user={auth.user}
      onLogout={auth.logout}
    >
      <TelemetryOverview t={t} cmd={cmd} showPidControl={true} showLockControl={true} />
    </OperatorLayout>
  );
}