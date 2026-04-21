import { useEffect, useState } from 'react';
import { userService } from '../services/userService';
import { eventService } from '../services/eventService';
import { useAuthStore } from '../hooks/useAuthStore';

interface JoinEventsProps {
  joinedEvents: any[];
  onEventJoined: (event: any) => void;
}

export function JoinEvents({ joinedEvents, onEventJoined }: JoinEventsProps) {
  const { userId } = useAuthStore();
  const [allEvents, setAllEvents] = useState<any[]>([]);
  const [joiningEvent, setJoiningEvent] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllEvents();
  }, []);

  const loadAllEvents = async () => {
    try {
      setLoading(true);
      const events = await eventService.allEvents();
      setAllEvents(events);
    } catch (error) {
      setMessage('Failed to load events');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinEvent = async (event: any) => {
    if (!userId) {
      setMessage('Please login first to join events');
      setMessageType('error');
      return;
    }

    setJoiningEvent(event.id);
    try {
      await userService.joinEvent(userId, event.id);
      setMessage(`Successfully joined "${event.title}"!`);
      setMessageType('success');
      onEventJoined(event);
    } catch (error) {
      setMessage('Failed to join the event. Please try again.');
      setMessageType('error');
    } finally {
      setJoiningEvent(null);
    }
  };

  const isEventJoined = (eventId: number) => {
    return joinedEvents.some(joined => joined.id === eventId);
  };

  if (loading) {
    return (
      <div className="dash-section">
        <h3 style={{ marginTop: 0 }}>Join Events</h3>
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
          Loading events...
        </div>
      </div>
    );
  }

  return (
    <div className="dash-section">
      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Available Events</h3>
        <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
          Discover and join events that interest you
        </p>
      </div>

      {message && (
        <div 
          className={`alert-message ${messageType}`} 
          style={{ 
            marginBottom: '1.5rem',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            fontSize: '0.9rem',
            backgroundColor: messageType === 'success' ? '#f0fdf4' : 
                           messageType === 'error' ? '#fef2f2' : '#eff6ff',
            color: messageType === 'success' ? '#16a34a' : 
                   messageType === 'error' ? '#dc2626' : '#2563eb',
            border: `1px solid ${messageType === 'success' ? '#bbf7d0' : 
                                messageType === 'error' ? '#fecaca' : '#bfdbfe'}`
          }}
        >
          {messageType === 'success' && '✅ '}
          {messageType === 'error' && '❌ '}
          {messageType === 'info' && 'ℹ️ '}
          {message}
        </div>
      )}

      <div className="event-grid">
        {allEvents.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem 1rem', 
            color: '#64748b',
            backgroundColor: '#f8fafc',
            borderRadius: '12px',
            border: '2px dashed #cbd5e1'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎪</div>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#475569' }}>No Events Available</h4>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Check back later for new events to join
            </p>
          </div>
        ) : (
          allEvents.map(event => {
            const hasJoined = isEventJoined(event.id);
            const isJoining = joiningEvent === event.id;
            
            return (
              <div key={event.id} className="event-card" style={{
                background: '#fff',
                border: hasJoined ? '2px solid #16a34a' : '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1.5rem',
                position: 'relative',
                transition: 'all 0.2s ease'
              }}>
                {hasJoined && (
                  <div style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    background: '#16a34a',
                    color: 'white',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '500'
                  }}>
                    ✓ Joined
                  </div>
                )}
                
                <h4 style={{ 
                  margin: '0 0 0.75rem 0', 
                  color: '#1e293b',
                  fontSize: '1.1rem',
                  lineHeight: '1.4'
                }}>
                  {event.title}
                </h4>
                
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '0.5rem', 
                  marginBottom: '1rem' 
                }}>
                  <div style={{ 
                    fontSize: '0.85rem', 
                    color: '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <span>📍</span>
                    {event.location}
                  </div>
                  <div style={{ 
                    fontSize: '0.85rem', 
                    color: '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <span>📅</span>
                    {new Date(event.eventDate).toLocaleDateString('en-US', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
                
                {event.description && (
                  <p style={{ 
                    fontSize: '0.9rem', 
                    color: '#475569',
                    lineHeight: '1.5',
                    margin: '0 0 1.25rem 0'
                  }}>
                    {event.description.length > 150 
                      ? `${event.description.slice(0, 150)}...` 
                      : event.description
                    }
                  </p>
                )}
                
                <div style={{ marginTop: 'auto' }}>
                  {hasJoined ? (
                    <button 
                      className="btn-joined" 
                      disabled 
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: 'none',
                        borderRadius: '8px',
                        backgroundColor: '#f0fdf4',
                        color: '#16a34a',
                        fontWeight: '500',
                        cursor: 'default',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      ✓ Already Joined
                    </button>
                  ) : (
                    <button 
                      className="btn-primary" 
                      disabled={isJoining}
                      onClick={() => handleJoinEvent(event)}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: 'none',
                        borderRadius: '8px',
                        backgroundColor: isJoining ? '#94a3b8' : '#2563eb',
                        color: 'white',
                        fontWeight: '500',
                        cursor: isJoining ? 'not-allowed' : 'pointer',
                        transition: 'background-color 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      {isJoining ? (
                        <>
                          <span style={{ 
                            display: 'inline-block',
                            width: '16px',
                            height: '16px',
                            border: '2px solid #ffffff',
                            borderTop: '2px solid transparent',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite'
                          }}></span>
                          Joining...
                        </>
                      ) : (
                        <>
                          ➕ Join Event
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
