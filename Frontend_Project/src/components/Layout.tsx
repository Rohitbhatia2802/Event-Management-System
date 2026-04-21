import { Link } from 'react-router-dom';
import { useAuthStore } from '../hooks/useAuthStore';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, role, logout } = useAuthStore();
  return (
    <div>
      <nav className="enhanced-nav">
        <div className="nav-brand">EventSphere</div>
        <div className="nav-links">
          <Link to="/events" className="nav-link">
            <span className="nav-icon">🎫</span>
            Events
          </Link>
          {role === 'Admin' && (
            <Link to="/admin" className="nav-link">
              <span className="nav-icon">📊</span>
              Admin Dashboard
            </Link>
          )}
          {role === 'User' && (
            <Link to="/user" className="nav-link">
              <span className="nav-icon">🏠</span>
              My Dashboard
            </Link>
          )}
        </div>
        <div className="nav-auth">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="nav-auth-link">Login</Link>
              <Link to="/register" className="nav-auth-btn">Register</Link>
            </>
          ) : (
            <button onClick={logout} className="nav-logout-btn">Logout</button>
          )}
        </div>
      </nav>
      <main className="container">{children}</main>
    </div>
  );
}
