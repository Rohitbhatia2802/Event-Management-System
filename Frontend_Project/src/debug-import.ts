// Temporary debug to validate module resolution
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import EventListPage from './pages/EventListPage';
import { useAuthStore } from './hooks/useAuthStore';

console.log('Modules loaded:', !!LoginPage, !!RegisterPage, !!AdminDashboard, !!UserDashboard, !!EventListPage, typeof useAuthStore);
