import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { eventService } from '../services/eventService';
import { userService } from '../services/userService';
import { useAuthStore } from '../hooks/useAuthStore';
import type { EventSummary } from '../types/api';
import '../modern-landing.css';

export default function EventListPage() {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [joinedEvents, setJoinedEvents] = useState<number[]>([]);
  const [joiningEvent, setJoiningEvent] = useState<number | null>(null);
  const { userId, role, isAuthenticated } = useAuthStore();
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');

  useEffect(() => {
    setLoading(true);
    eventService.allEvents()
      .then(setEvents)
      .catch(() => {
        setMessage('Failed to load events');
        setMessageType('error');
      })
      .finally(() => setLoading(false));
  }, []);

  // Load joined events for the user
  useEffect(() => {
    if (userId && isAuthenticated) {
      userService.joinedEvents(userId)
        .then(events => {
          // Extract the event IDs from the joined events
          const eventIds = events.map((event: any) => event.id);
          setJoinedEvents(eventIds);
        })
        .catch(error => {
          console.error('Failed to fetch joined events:', error);
        });
    }
  }, [userId, isAuthenticated]);

  const join = async (eventId: number) => {
    if (!userId) {
      setMessage('Please login first to join events');
      setMessageType('error');
      return;
    }
    
    setJoiningEvent(eventId);
    try {
      await userService.joinEvent(userId, eventId);
      setMessage('Successfully joined the event!');
      setMessageType('success');
      
      // Add the event to the joined events
      setJoinedEvents(prev => [...prev, eventId]);
      
      // After a few seconds, clear the success message
      setTimeout(() => {
        if (message.includes('Successfully joined')) {
          setMessage('');
        }
      }, 3000);
    } catch (error) {
      console.error('Failed to join event:', error);
      setMessage('Failed to join the event. Please try again.');
      setMessageType('error');
    } finally {
      setJoiningEvent(null);
    }
  };

  return (
    <div className="modern-wave-bg">
      <div className="modern-container">
        <Layout>
          <div style={{ padding: '2rem 0' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h1 style={{ 
                fontSize: '2.5rem', 
                fontWeight: 'bold', 
                margin: '0 0 1rem 0', 
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Discover Events
              </h1>
              <p style={{ 
                fontSize: '1.1rem', 
                color: '#64748b', 
                margin: 0, 
                maxWidth: '600px', 
                marginLeft: 'auto', 
                marginRight: 'auto' 
              }}>
                Browse and join upcoming events in your area
              </p>
            </div>
      
      {message && (
        <div style={{ 
          padding: '1rem 1.5rem', 
          borderRadius: '12px', 
          marginBottom: '2rem',
          fontSize: '0.95rem',
          fontWeight: '500',
          backgroundColor: messageType === 'success' ? '#f0fdf4' : messageType === 'error' ? '#fef2f2' : '#eff6ff',
          color: messageType === 'success' ? '#16a34a' : messageType === 'error' ? '#dc2626' : '#2563eb',
          border: `1px solid ${messageType === 'success' ? '#bbf7d0' : messageType === 'error' ? '#fecaca' : '#bfdbfe'}`,
          backdropFilter: 'blur(10px)'
        }}>
          {messageType === 'success' && '✅ '}
          {messageType === 'error' && '❌ '}
          {messageType === 'info' && 'ℹ️ '}
          {message}
        </div>
      )}
      
      {loading ? (
        <div style={{
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1rem',
          padding: '3rem 0',
          color: '#64748b'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid #e2e8f0',
            borderTop: '3px solid #667eea',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p>Loading events...</p>
        </div>
      ) : events.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem',
          padding: '0 0 2rem 0'
        }}>
          {events.map((e, index) => {
            const dateObj = new Date(e.eventDate);
            const isLive = dateObj.toDateString() === new Date().toDateString();
            const status = isLive ? 'LIVE' : (dateObj > new Date() ? 'UPCOMING' : 'PAST');
            const hasJoined = joinedEvents.includes(e.id);
            
            return (
              <div key={e.id} style={{
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(226, 232, 240, 0.8)',
                borderRadius: '20px',
                overflow: 'hidden',
                transition: '0.3s ease',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
                position: 'relative',
                opacity: 0,
                transform: 'translateY(20px)',
                animation: `fade-in-up 0.5s ease ${index * 100}ms forwards`
              }}
              onMouseEnter={(event) => {
                event.currentTarget.style.transform = 'translateY(-10px)';
                event.currentTarget.style.boxShadow = '0 20px 30px -10px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(event) => {
                event.currentTarget.style.transform = 'translateY(0)';
                event.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.05)';
              }}>
                {/* Event Date */}
                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: isLive ? 'linear-gradient(135deg, #ef4444, #f87171)' : status === 'UPCOMING' ? 'linear-gradient(135deg, #2563eb, #3b82f6)' : 'linear-gradient(135deg, #6b7280, #9ca3af)',
                  color: 'white',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  boxShadow: '0 8px 16px -4px rgba(37, 99, 235, 0.3)'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.7rem', opacity: 0.9 }}>
                      {dateObj.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()}
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '700' }}>
                      {dateObj.getDate()}
                    </div>
                  </div>
                </div>

                {/* Event Content */}
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '700', 
                    margin: '0 0 1rem 0', 
                    color: '#0f172a',
                    paddingRight: '4rem'
                  }}>
                    {e.title}
                  </h3>
                  
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    marginBottom: '1rem',
                    fontSize: '0.9rem',
                    color: '#64748b'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" style={{ width: '16px', height: '16px' }}>
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" />
                      </svg>
                      {dateObj.toLocaleDateString()} at {dateObj.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                    </div>
                    {e.location && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" style={{ width: '16px', height: '16px' }}>
                          <path fillRule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 002.273 1.765 11.842 11.842 0 00.976.544l.062.029.018.008.006.003zM10 11.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" clipRule="evenodd" />
                        </svg>
                        {e.location}
                      </div>
                    )}
                  </div>
                  
                  {e.description && (
                    <p style={{
                      fontSize: '0.95rem',
                      lineHeight: '1.6',
                      color: '#475569',
                      margin: '0 0 1.5rem 0'
                    }}>
                      {e.description.length > 140 ? e.description.slice(0, 137) + '…' : e.description}
                    </p>
                  )}
                  
                  <div style={{
                    display: 'flex',
                    gap: '0.75rem',
                    alignItems: 'center',
                    marginTop: 'auto'
                  }}>
                    {role === 'User' && (
                      hasJoined ? (
                        <button style={{
                          background: 'linear-gradient(135deg, #10b981, #34d399)',
                          color: 'white',
                          border: 'none',
                          padding: '0.75rem 1.5rem',
                          borderRadius: '12px',
                          fontSize: '0.9rem',
                          fontWeight: '600',
                          cursor: 'default',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          opacity: 0.8
                        }} disabled>
                          <span>✓</span>Joined
                        </button>
                      ) : (
                        <button 
                          style={{
                            background: 'linear-gradient(135deg, #667eea, #764ba2)',
                            color: 'white',
                            border: 'none',
                            padding: '0.75rem 1.5rem',
                            borderRadius: '12px',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            cursor: joiningEvent === e.id ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.3s ease',
                            opacity: joiningEvent === e.id ? 0.7 : 1
                          }}
                          onClick={() => join(e.id)}
                          disabled={joiningEvent === e.id}
                          onMouseEnter={(event) => {
                            if (joiningEvent !== e.id) {
                              event.currentTarget.style.transform = 'translateY(-2px)';
                              event.currentTarget.style.boxShadow = '0 8px 16px -4px rgba(102, 126, 234, 0.4)';
                            }
                          }}
                          onMouseLeave={(event) => {
                            event.currentTarget.style.transform = 'translateY(0)';
                            event.currentTarget.style.boxShadow = 'none';
                          }}
                        >
                          {joiningEvent === e.id ? (
                            <>
                              <div style={{
                                width: '16px',
                                height: '16px',
                                border: '2px solid rgba(255, 255, 255, 0.3)',
                                borderTop: '2px solid white',
                                borderRadius: '50%',
                                animation: 'spin 1s linear infinite'
                              }}></div>
                              Joining...
                            </>
                          ) : (
                            <>
                              <span>🎟️</span>Join Event
                            </>
                          )}
                        </button>
                      )
                    )}
                    
                    <button style={{
                      background: 'rgba(255, 255, 255, 0.8)',
                      color: '#667eea',
                      border: '1px solid rgba(102, 126, 234, 0.2)',
                      padding: '0.75rem 1.25rem',
                      borderRadius: '12px',
                      fontSize: '0.9rem',
                      fontWeight: '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.3s ease',
                      backdropFilter: 'blur(10px)'
                    }}
                    onMouseEnter={(event) => {
                      event.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                      event.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.3)';
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)';
                      event.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.2)';
                    }}
                    type="button">
                      <span>📋</span>Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ 
          textAlign: 'center', 
          padding: '3rem 0', 
          color: '#64748b' 
        }}>
          <p style={{ fontSize: '1.1rem' }}>No events available at this time.</p>
        </div>
      )}
          </div>
        </Layout>
      </div>
    </div>
  );
}
