import { Route, Routes, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import EventListPage from './pages/EventListPage';
import { useAuthStore } from './hooks/useAuthStore';

export default function App() {
  const { isAuthenticated, role } = useAuthStore();
  const dash = role === 'Admin' ? '/admin' : role === 'User' ? '/user' : '/';
  return (
    <Routes>
      <Route path="/" element={isAuthenticated ? <Navigate to={dash} replace /> : <LoginPage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to={dash} replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={dash} replace /> : <RegisterPage />} />
      <Route path="/events" element={<EventListPage />} />
      <Route path="/admin" element={isAuthenticated && role === 'Admin' ? <AdminDashboard /> : <Navigate to="/login" replace />} />
      <Route path="/user" element={isAuthenticated && role === 'User' ? <UserDashboard /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to={dash} replace />} />
    </Routes>
  );
}
