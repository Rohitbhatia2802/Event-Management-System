import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../hooks/useAuthStore';
import '../modern-landing.css';

interface Item { label: string; to: string; icon?: string }

export function DashboardLayout({ items, children, footer }: { items: Item[]; children: ReactNode; footer?: ReactNode }) {
  const { logout } = useAuthStore();
  const location = useLocation();
  
  // Check if the current location matches a menu item
  const isActive = (to: string) => {
    // For items like '/admin', we need to handle '/admin?tab=xxx' case
    const basePath = location.pathname;
    const baseItemPath = to.split('?')[0];
    
    if (basePath === baseItemPath) {
      // If the base paths match, check if we need to match query params
      if (to.includes('?')) {
        const toParams = new URLSearchParams(to.split('?')[1]);
        const currentParams = new URLSearchParams(location.search);
        
        // Check if tab parameter matches
        if (toParams.has('tab')) {
          return toParams.get('tab') === currentParams.get('tab');
        }
        return true;
      }
      // If the item doesn't have query params, it's only active if the current URL also doesn't have query params
      return !location.search;
    }
    return false;
  };
  
  return (
    <div className="modern-wave-bg">
      <div className="modern-container">
        <div className="dash-shell" style={{ 
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.1)',
          minHeight: 'calc(100vh - 4rem)',
          margin: '2rem 0'
        }}>
          <aside className="dash-aside" style={{
            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
            backdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(226, 232, 240, 0.8)'
          }}>
            <div className="dash-brand" style={{
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontSize: '1.25rem',
              fontWeight: 'bold'
            }}>
              EventSphere
            </div>
            <nav className="dash-nav" style={{ marginTop: '1.5rem' }}>
              {items.map(i => (
                <Link 
                  key={i.to} 
                  to={i.to} 
                  className={isActive(i.to) ? 'dash-link active' : 'dash-link'}
                  style={{
                    background: isActive(i.to) ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
                    backdropFilter: isActive(i.to) ? 'blur(10px)' : 'none',
                    borderRadius: '12px',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {i.icon && <span className="icon" aria-hidden>{i.icon}</span>}
                  {i.label}
                </Link>
              ))}
            </nav>
            <div className="dash-aside-footer">
              <button onClick={logout} className="dash-logout" style={{
                background: 'linear-gradient(135deg, #ef4444, #f87171)',
                borderRadius: '12px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 16px -4px rgba(239, 68, 68, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
                Logout
              </button>
              {footer}
            </div>
          </aside>
          <main className="dash-main" style={{
            background: 'transparent',
            backdropFilter: 'blur(5px)'
          }}>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
