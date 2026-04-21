import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { JoinEvents } from '../components/JoinEvents';
import { userService } from '../services/userService';
import { eventService } from '../services/eventService';
import { useAuthStore } from '../hooks/useAuthStore';
import { useLocation } from 'react-router-dom';

type Tab = 'overview' | 'join-events' | 'my-events' | 'access';

export default function UserDashboard() {
  const { userId, name } = useAuthStore();
  const location = useLocation();
  const [joined, setJoined] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [accessOptions, setAccessOptions] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [assign, setAssign] = useState({ eventName: '', accessOptionName: '' });
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState<Tab>('overview');

  useEffect(() => { 
    if (userId) {
      userService.joinedEvents(userId)
        .then(setJoined)
        .catch(() => setMsg('Failed to load joined events')); 
    }
  }, [userId]);

  // Load all events for the access dropdown
  useEffect(() => {
    if (tab === 'access' && userId) {
      // Only load events that the user has joined
      userService.joinedEvents(userId)
        .then(joinedEvents => {
          setEvents(joinedEvents);
          if (joinedEvents.length === 0) {
            setMsg('You need to join events first before accessing event options');
          }
        })
        .catch(() => setMsg('Failed to load joined events'));
    }
  }, [tab, userId]);

  // Load access options when an event is selected
  useEffect(() => {
    if (selectedEventId) {
      eventService.accessOptions(selectedEventId)
        .then(setAccessOptions)
        .catch(() => {
          setAccessOptions([]);
          setMsg('Failed to load access options');
        });
    } else {
      setAccessOptions([]);
    }
  }, [selectedEventId]);

  const submitAssign = async () => {
    if (!userId) return;
    
    if (!assign.eventName || !assign.accessOptionName) {
      setMsg('Please select both an event and an access option');
      return;
    }
    
    try {
      await userService.assignAccessOption({ userId, ...assign });
      setMsg('Access option assigned successfully! Check your email for the QR code.');
      setAssign({ eventName: '', accessOptionName: '' });
      setSelectedEventId(null);
      // Refresh the joined events to update the UI
      if (userId) {
        userService.joinedEvents(userId).then(setEvents).catch(() => {});
      }
    } catch (error: any) {
      console.error('Error assigning access option:', error);
      
      // Extract more specific error message from the response
      let errorMessage = 'Failed to assign access option. Please try again later.';
      
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setMsg(errorMessage);
    }
  };

  const items = [
    { label: 'Dashboard', to: '/user', icon: '🏠' },
    { label: 'Join Events', to: '/user?tab=join-events', icon: '➕' },
    { label: 'My Events', to: '/user?tab=my-events', icon: '🎟️' },
    { label: 'Access', to: '/user?tab=access', icon: '🔐' }
  ];

  useEffect(() => { 
    const qp = new URLSearchParams(location.search).get('tab') as Tab | null; 
    if (qp) {
      setTab(qp);
    } else {
      setTab('overview');
    }
  }, [location.search]); // Listen to search parameter changes

  return (
    <DashboardLayout items={items}>
      <div style={{ display:'flex', flexDirection:'column', gap:'2rem' }}>
        <div>
          <h1 style={{ margin:0 }}>Welcome {name || 'User'}</h1>
          <p style={{ marginTop: '.4rem', fontSize: '.85rem', color: '#64748b' }}>Your event participation overview.</p>
        </div>

        {tab === 'overview' && (
          <section className="dash-section">
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Dashboard Overview</h3>
              <p style={{ fontSize: '0.95rem', color: '#64748b', margin: 0 }}>
                Manage your event participation and access options
              </p>
            </div>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
              gap: '1.5rem',
              marginBottom: '2rem'
            }}>
              {/* Quick Actions Card */}
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '16px',
                padding: '2rem',
                color: 'white',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '-50px',
                  right: '-50px',
                  width: '100px',
                  height: '100px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '50%'
                }}></div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <h4 style={{ margin: '0 0 1rem 0', fontSize: '1.3rem' }}>🎯 Quick Actions</h4>
                  <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.9rem', opacity: 0.9 }}>
                    Get started with your event journey
                  </p>
                  <button 
                    onClick={() => setTab('join-events')}
                    style={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      color: 'white',
                      padding: '0.75rem 1.5rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: '500',
                      transition: 'all 0.2s ease',
                      backdropFilter: 'blur(10px)'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                    }}
                  >
                    ➕ Discover Events
                  </button>
                </div>
              </div>

              {/* My Events Summary Card */}
              <div style={{
                background: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '2rem'
              }}>
                <h4 style={{ margin: '0 0 1rem 0', color: '#1e293b', fontSize: '1.3rem' }}>🎟️ My Events</h4>
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '0.5rem' }}>
                    {joined.length}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
                    {joined.length === 0 ? 'No events joined yet' : 
                     joined.length === 1 ? 'Event joined' : 'Events joined'}
                  </p>
                </div>
                <button 
                  onClick={() => setTab('my-events')}
                  style={{
                    background: joined.length > 0 ? '#2563eb' : '#94a3b8',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '8px',
                    cursor: joined.length > 0 ? 'pointer' : 'not-allowed',
                    fontSize: '0.9rem',
                    fontWeight: '500',
                    transition: 'background-color 0.2s ease'
                  }}
                  disabled={joined.length === 0}
                >
                  {joined.length > 0 ? 'View My Events' : 'Join Events First'}
                </button>
              </div>
            </div>

            {/* Navigation Help */}
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '1.5rem'
            }}>
              <h4 style={{ margin: '0 0 1rem 0', color: '#1e293b', fontSize: '1.1rem' }}>🧭 Getting Started</h4>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>1️⃣</span>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '500', color: '#1e293b' }}>Join Events</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Browse and join events you're interested in</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>2️⃣</span>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '500', color: '#1e293b' }}>Get Access</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Choose access options for your events</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>3️⃣</span>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '500', color: '#1e293b' }}>Enjoy Events</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Receive QR codes and enjoy your events</div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {tab === 'join-events' && (
          <JoinEvents 
            joinedEvents={joined} 
            onEventJoined={(event) => setJoined(prev => [...prev, event])} 
          />
        )}

        {tab === 'my-events' && (
          <section className="dash-section">
            <h3 style={{ marginTop:0 }}>My Events</h3>
            <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:'.45rem' }}>
              {joined.map(ev => <li key={ev.id} style={{ background:'#fff', border:'1px solid #e2e8f0', padding:'.6rem .75rem', borderRadius:10, fontSize:'.75rem' }}>{ev.name || ev.title}</li>)}
              {joined.length===0 && <li style={{ fontSize:'.7rem', color:'#64748b' }}>No events joined yet. <a href="/events" style={{color: '#2563eb', textDecoration: 'none'}}>Browse events</a> to join.</li>}
              {joined.length===0 && <li style={{ fontSize:'.7rem', color:'#64748b' }}>No events joined yet.</li>}
            </ul>
          </section>
        )}

        {tab === 'access' && (
          <section className="dash-section" style={{ display:'flex', flexDirection:'column', gap:'1.5rem' }}>
            <h3 style={{ marginTop:0 }}>Assign Access Option</h3>
            
            {events.length > 0 ? (
              <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
                {/* Event Selection */}
                <div>
                  <label style={{ display: 'block', fontSize: '.85rem', fontWeight: '500', marginBottom: '.5rem', color: '#475569' }}>
                    Select Your Joined Event:
                  </label>
                  <select 
                    value={selectedEventId || ''}
                    onChange={(e) => {
                      const id = Number(e.target.value);
                      setSelectedEventId(id);
                      if (id) {
                        const selectedEvent = events.find(ev => ev.id === id);
                        if (selectedEvent) {
                          setAssign(prev => ({ ...prev, eventName: selectedEvent.title || selectedEvent.name }));
                        }
                      } else {
                        setAssign(prev => ({ ...prev, eventName: '' }));
                      }
                    }}
                    style={{ width: '100%', padding: '.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  >
                    <option value="">-- Select an Event --</option>
                    {events.map(ev => (
                      <option key={ev.id} value={ev.id}>{ev.title || ev.name}</option>
                    ))}
                  </select>
                </div>
              
                {/* Access Option Selection */}
                <div>
                  <label style={{ display: 'block', fontSize: '.85rem', fontWeight: '500', marginBottom: '.5rem', color: '#475569' }}>
                    Select Access Option:
                  </label>
                  <select 
                    value={assign.accessOptionName}
                    onChange={(e) => setAssign(prev => ({ ...prev, accessOptionName: e.target.value }))}
                    disabled={!selectedEventId || accessOptions.length === 0}
                    style={{ width: '100%', padding: '.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  >
                    <option value="">-- Select an Access Option --</option>
                    {accessOptions.map(opt => (
                      <option key={opt.id} value={opt.name}>{opt.name} (${Number(opt.price).toFixed(2)})</option>
                    ))}
                  </select>
                  {selectedEventId && accessOptions.length === 0 && (
                    <p style={{ fontSize: '.75rem', color: '#64748b', margin: '.5rem 0 0' }}>
                      No access options available for this event.
                    </p>
                  )}
                </div>
                
                {/* Assign Button */}
                <div>
                  <button 
                    onClick={submitAssign}
                    disabled={!assign.eventName || !assign.accessOptionName}
                    style={{ 
                      padding: '.75rem 1.25rem',
                      backgroundColor: (!assign.eventName || !assign.accessOptionName) ? '#94a3b8' : '#2563eb'
                    }}
                  >
                    Assign Access Option
                  </button>
                  
                  <p style={{ fontSize: '.75rem', color: '#64748b', margin: '.75rem 0 0' }}>
                    Once assigned, you will receive an email with a QR code for your access option.
                  </p>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '.85rem', color: '#64748b', textAlign: 'center', padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                <span style={{ display: 'block', fontSize: '1.5rem', marginBottom: '.5rem' }}>🎟️</span>
                You need to join events first before you can assign access options. 
                <br />
                <a href="/events" style={{color: '#2563eb', textDecoration: 'none', display: 'inline-block', marginTop: '.5rem'}}>Browse events</a> to join.
              </p>
            )}
            
            {msg && (
              <div style={{ 
                padding: '.75rem 1rem', 
                borderRadius: '8px', 
                fontSize: '.85rem',
                backgroundColor: msg.includes('success') ? '#f0fdf4' : msg.includes('Failed') ? '#fef2f2' : '#eff6ff',
                color: msg.includes('success') ? '#16a34a' : msg.includes('Failed') ? '#dc2626' : '#2563eb',
                borderLeft: `4px solid ${msg.includes('success') ? '#16a34a' : msg.includes('Failed') ? '#dc2626' : '#2563eb'}`,
                marginTop: '1rem'
              }}>
                {msg.includes('success') ? '✅ ' : msg.includes('Failed') ? '❌ ' : 'ℹ️ '}
                {msg}
              </div>
            )}
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
