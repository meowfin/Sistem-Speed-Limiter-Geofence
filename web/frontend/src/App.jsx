import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import useAuth from './hooks/useAuth';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import RoleRedirect from './components/Auth/RoleRedirect';
import LoginPage from './pages/LoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import OperatorDashboardPage from './pages/operator/OperatorDashboardPage';

export default function App() {
  const auth = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoleRedirect auth={auth} />} />
        <Route path="/login" element={<LoginPage auth={auth} />} />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute auth={auth} allowedRoles={['admin']}>
              <AdminDashboardPage auth={auth} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/operator/dashboard"
          element={
            <ProtectedRoute auth={auth} allowedRoles={['operator']}>
              <OperatorDashboardPage auth={auth} />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}