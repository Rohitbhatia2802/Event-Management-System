import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import '../styles/auth.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await userService.register({ name, email, isAdmin });
      setMsg('Registered. Redirecting...');
      setTimeout(() => navigate('/login'), 1000);
    } catch (err) {
      setError('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="full-dark-shell modern-wave-bg">
      {/* Modern Wave Animation Background */}
      <div className="wave-container">
        <div className="wave-bg">
          <svg className="wave-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path className="wave-path wave-1" d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
          </svg>
          <svg className="wave-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path className="wave-path wave-2" d="M985.66,92.83C906.67,72,823.78,31,743.84,14.19c-82.26-17.34-168.06-16.33-250.45.39-57.84,11.73-114,31.07-172,41.86A600.21,600.21,0,0,1,0,27.35V120H1200V95.8C1132.19,118.92,1055.71,111.31,985.66,92.83Z"></path>
          </svg>
          <svg className="wave-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path className="wave-path wave-3" d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z"></path>
          </svg>
        </div>
        
        {/* Floating Particles */}
        <div className="particles">
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
          <div className="particle"></div>
        </div>

        {/* Gradient Overlay */}
        <div className="gradient-overlay"></div>
      </div>

      <div className="auth-panel modern-glass">
        <div className="auth-brand">
          <span className="auth-logo">🎪</span>
          Event Manager
        </div>
        
        <h1 className="auth-title">Join the Community</h1>
        <p className="auth-subtitle">Create your account and start organizing amazing events</p>
        
        <form onSubmit={submit} className="auth-form">
          <label>
            Full Name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="auth-input modern-input"
              placeholder="Enter your full name"
              required
            />
          </label>
          
          <label>
            Email Address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="auth-input modern-input"
              placeholder="Enter your email"
              required
            />
          </label>
          
          <label style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            fontSize: '0.9rem',
            marginTop: '0.5rem',
            cursor: 'pointer',
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: '500'
          }}>
            <input 
              type="checkbox" 
              checked={isAdmin} 
              onChange={(e) => setIsAdmin(e.target.checked)} 
              style={{ 
                accentColor: '#8b5cf6',
                width: '20px',
                height: '20px',
                cursor: 'pointer'
              }} 
            />
            <span>Register as Event Admin</span>
          </label>
          
          {error && <p className="error-msg">{error}</p>}
          {msg && <p className="success-msg">{msg}</p>}
          
          <div className="auth-actions">
            <button 
              type="submit" 
              className="btn-primary-modern" 
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>
        </form>
        
        <div className="auth-footer">
          <p>Already have an account? <Link to="/login" className="inline-link modern-link">Sign in here</Link></p>
        </div>
      </div>
    </div>
  );
}
