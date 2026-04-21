import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { adminService } from '../services/adminService';
import { eventService } from '../services/eventService';
import { useAuthStore } from '../hooks/useAuthStore';
import { useLocation } from 'react-router-dom';
import type { EventCreateDTO, CreateEventAccessOptionDTO } from '../types/api';
import '../styles/admin-dashboard.css';

type Tab = 'overview' | 'events' | 'access';

export default function AdminDashboard() {
  const { userId } = useAuthStore();
  const location = useLocation();
  const adminId = userId!;
  const [tab, setTab] = useState<Tab>('overview');
  const [events, setEvents] = useState<any[]>([]);
  const [accessOptions, setAccessOptions] = useState<any[]>([]);
  const [form, setForm] = useState<EventCreateDTO>({ title: '', description: '', location: '', eventDate: '', eventType: 0, createdByAdminId: adminId });
  const [accessForm, setAccessForm] = useState<CreateEventAccessOptionDTO>({ name: '', price: 0, accessType: 0 });
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [msg, setMsg] = useState('');

  const loadEvents = () => eventService.allEvents().then(setEvents).catch(() => setMsg('Load failed'));
  const loadAccess = (eventId: number) => eventService.accessOptions(eventId).then(setAccessOptions).catch(() => setAccessOptions([]));
  useEffect(() => { loadEvents(); }, []);
  
  // Auto-clear messages after 3 seconds
  useEffect(() => {
    if (msg) {
      const timer = setTimeout(() => setMsg(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [msg]);

  const createEvent = async () => {
    try { 
      await adminService.createEvent({ ...form, createdByAdminId: adminId }); 
      setMsg('Event created successfully! 🎉'); 
      setForm({ title: '', description: '', location: '', eventDate: '', eventType: 0, createdByAdminId: adminId }); 
      loadEvents(); 
    }
    catch { setMsg('Failed to create event'); }
  };
  const addAccess = async () => {
    if (!selectedEventId) return; 
    try { 
      await adminService.addAccessOption(adminId, selectedEventId, accessForm); 
      setMsg('Access option added successfully! 🎉'); 
      setAccessForm({ name: '', price: 0, accessType: 0 }); 
      loadAccess(selectedEventId); 
    } catch { 
      setMsg('Failed to add access option'); 
    }
  };

  const items = [
    { label: 'Dashboard', to: '/admin', icon: '📊' },
    { label: 'Events', to: '/admin?tab=events', icon: '🎫' },
    { label: 'Access', to: '/admin?tab=access', icon: '🔑' }
  ];

  // Sync tab with query param
  useEffect(() => {
    const qp = new URLSearchParams(location.search).get('tab') as Tab | null;
    if (qp) {
      setTab(qp);
      
      // If changing to access tab, make sure events are loaded
      if (qp === 'access' && events.length === 0) {
        loadEvents();
      }
    } else {
      setTab('overview');
    }
  }, [location.search, events.length]); // Listen to search parameter changes

  return (
    <DashboardLayout items={items}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="dashboard-header">
          <h1 className="dashboard-title">Admin Dashboard</h1>
          <p className="dashboard-subtitle">Manage your events, track performance, and engage with attendees.</p>
        </div>

        {tab === 'overview' && (
          <>
            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-header">
                  <div className="stat-icon">🎫</div>
                  <span className="stat-trend">↑ 12%</span>
                </div>
                <div className="stat-label">Total Events</div>
                <div className="stat-value">{events.length}</div>
                <div className="stat-description">Active events in your portfolio</div>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <div className="stat-icon">👥</div>
                  <span className="stat-trend">↑ 8%</span>
                </div>
                <div className="stat-label">Total Attendees</div>
                <div className="stat-value">{events.reduce((sum, ev) => sum + (ev.attendeeCount || 0), 0)}</div>
                <div className="stat-description">Registered across all events</div>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <div className="stat-icon">💰</div>
                  <span className="stat-trend">↑ 15%</span>
                </div>
                <div className="stat-label">Revenue</div>
                <div className="stat-value">$0</div>
                <div className="stat-description">Total earnings this month</div>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <div className="stat-icon">🔑</div>
                  <span className="stat-trend">↑ 5%</span>
                </div>
                <div className="stat-label">Access Options</div>
                <div className="stat-value">{events.reduce((sum, ev) => sum + (ev.accessOptionsCount || 0), 0)}</div>
                <div className="stat-description">Ticket types available</div>
              </div>
            </div>

            {/* Upcoming Events */}
            {events.length > 0 ? (
              <section className="upcoming-events-section">
                <div className="section-title-with-action">
                  <h3 className="upcoming-title">
                    📅 Upcoming Events
                  </h3>
                  <a href="/admin?tab=events" className="view-all-link">
                    View All →
                  </a>
                </div>
                
                <div className="event-cards-grid">
                  {events.slice(0, 3).map(ev => (
                    <div className="event-preview-card" key={ev.id} onClick={() => {
                      setSelectedEventId(ev.id);
                      window.location.href = '/admin?tab=events';
                    }}>
                      <div className="event-image-placeholder">
                        {ev.eventType === 0 ? '🍔' : ev.eventType === 1 ? '🎵' : ev.eventType === 2 ? '🎤' : '🎭'}
                      </div>
                      <div className="event-preview-body">
                        <h4 className="event-preview-title">{ev.title}</h4>
                        <div className="event-preview-meta">
                          <div className="event-preview-detail">
                            📍 {ev.location}
                          </div>
                          <div className="event-preview-detail">
                            📅 {new Date(ev.eventDate).toLocaleDateString()}
                          </div>
                          <div className="event-preview-detail">
                            ⏰ {new Date(ev.eventDate).toLocaleTimeString()}
                          </div>
                        </div>
                        <div className="event-preview-badge">
                          {ev.eventType === 0 ? '🍔 Food' : ev.eventType === 1 ? '🎵 Concert' : ev.eventType === 2 ? '🎤 Comedy' : '🎭 Theatre'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <div className="overview-empty-state">
                <div className="overview-empty-icon">🎪</div>
                <h3 className="overview-empty-title">No Events Yet</h3>
                <p className="overview-empty-text">
                  Get started by creating your first event and start managing attendees!
                </p>
                <a href="/admin?tab=events" className="overview-empty-cta">
                  ✨ Create Your First Event
                </a>
              </div>
            )}

            {/* Quick Actions */}
            <section className="quick-actions-section">
              <h3 className="quick-actions-title">
                ⚡ Quick Actions
              </h3>
              <div className="quick-actions-grid">
                <a href="/admin?tab=events" className="quick-action-btn">
                  <div className="quick-action-icon">➕</div>
                  <div className="quick-action-label">Create Event</div>
                  <div className="quick-action-description">Add a new event</div>
                </a>
                <a href="/admin?tab=access" className="quick-action-btn">
                  <div className="quick-action-icon">🎟️</div>
                  <div className="quick-action-label">Manage Access</div>
                  <div className="quick-action-description">Set ticket options</div>
                </a>
                <a href="/admin?tab=events" className="quick-action-btn">
                  <div className="quick-action-icon">📊</div>
                  <div className="quick-action-label">View Analytics</div>
                  <div className="quick-action-description">Track performance</div>
                </a>
                <a href="/admin?tab=events" className="quick-action-btn">
                  <div className="quick-action-icon">👥</div>
                  <div className="quick-action-label">Manage Attendees</div>
                  <div className="quick-action-description">View registrations</div>
                </a>
              </div>
            </section>
          </>
        )}

        {tab === 'events' && (
          <>
            {msg && (
              <div className="success-message">
                ✅ {msg}
              </div>
            )}
            
            <section className="create-event-section">
              <div className="section-header">
                <div className="section-icon">🎉</div>
                <div>
                  <h3 className="section-title">Create Event</h3>
                  <p className="section-subtitle">Fill in the details to create a new event</p>
                </div>
              </div>
              
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">
                    Event Title <span className="required">*</span>
                  </label>
                  <input 
                    className="form-input"
                    placeholder="e.g., Summer Music Festival" 
                    value={form.title} 
                    onChange={e => setForm({ ...form, title: e.target.value })} 
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">
                    Location <span className="required">*</span>
                  </label>
                  <input 
                    className="form-input"
                    placeholder="e.g., Central Park, NY" 
                    value={form.location} 
                    onChange={e => setForm({ ...form, location: e.target.value })} 
                  />
                </div>
                
                <div className="form-group full-width">
                  <label className="form-label">
                    Description <span className="required">*</span>
                  </label>
                  <textarea 
                    className="form-textarea"
                    placeholder="Provide a detailed description of your event..." 
                    value={form.description} 
                    onChange={e => setForm({ ...form, description: e.target.value })} 
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">
                    Event Date & Time <span className="required">*</span>
                  </label>
                  <input 
                    className="form-input"
                    type="datetime-local" 
                    value={form.eventDate} 
                    onChange={e => setForm({ ...form, eventDate: e.target.value })} 
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">
                    Event Type <span className="required">*</span>
                  </label>
                  <select 
                    className="form-select"
                    value={form.eventType} 
                    onChange={e => setForm({ ...form, eventType: Number(e.target.value) })}
                  >
                    <option value={0}>🍔 Food & Dining</option>
                    <option value={1}>🎵 Concert</option>
                    <option value={2}>🎤 Stand-Up Comedy</option>
                    <option value={3}>🎭 Theatre</option>
                  </select>
                </div>
              </div>
              
              <div className="form-actions">
                <button className="btn-secondary" onClick={() => setForm({ title: '', description: '', location: '', eventDate: '', eventType: 0, createdByAdminId: adminId })}>
                  Clear Form
                </button>
                <button className="btn-primary" onClick={createEvent}>
                  ✨ Create Event
                </button>
              </div>
            </section>
            
            <section className="events-list-section">
              <div className="events-list-header">
                <h3 className="events-list-title">Your Events</h3>
                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{events.length} Total</span>
              </div>
              
              {events.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📅</div>
                  <p className="empty-state-text">No events created yet. Start by creating your first event above!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {events.map(ev => (
                    <div 
                      key={ev.id} 
                      className={`event-card ${selectedEventId === ev.id ? 'selected' : ''}`}
                      onClick={() => { setSelectedEventId(ev.id); loadAccess(ev.id); }}
                    >
                      <div className="event-icon">
                        {ev.eventType === 0 ? '🍔' : ev.eventType === 1 ? '🎵' : ev.eventType === 2 ? '🎤' : '🎭'}
                      </div>
                      <div className="event-info">
                        <div className="event-title">{ev.title}</div>
                        <div className="event-meta">
                          <span>📍 {ev.location}</span>
                          <span>📅 {new Date(ev.eventDate).toLocaleDateString()}</span>
                          <span>⏰ {new Date(ev.eventDate).toLocaleTimeString()}</span>
                        </div>
                      </div>
                      <div className="event-actions">
                        <button 
                          className="btn-edit" 
                          onClick={(e) => {
                            e.stopPropagation();
                            const updated: EventCreateDTO = { ...form, title: ev.title + ' *', createdByAdminId: adminId } as EventCreateDTO; 
                            adminService.updateEvent(adminId, ev.id, updated).then(() => { setMsg('Updated'); loadEvents(); });
                          }}
                        >
                          ✏️ Edit
                        </button>
                        <button 
                          className="btn-delete" 
                          onClick={(e) => { 
                            e.stopPropagation();
                            adminService.deleteEvent(adminId, ev.id).then(() => { setMsg('Deleted'); loadEvents(); }); 
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {tab === 'access' && (
          <>
            {msg && (
              <div className="success-message">
                ✅ {msg}
              </div>
            )}
            
            <section className="access-options-section">
              <div className="section-header">
                <div className="section-icon">🔑</div>
                <div>
                  <h3 className="section-title">Access Options</h3>
                  <p className="section-subtitle">Manage ticket types and pricing for your events</p>
                </div>
              </div>
              
              {/* Event Selection */}
              <div className="event-selector-card">
                <label className="event-selector-label">
                  🎯 Select Event <span className="required">*</span>
                </label>
                <select 
                  className="event-select"
                  value={selectedEventId || ''} 
                  onChange={(e) => {
                    const eventId = Number(e.target.value);
                    setSelectedEventId(eventId);
                    if (eventId) loadAccess(eventId);
                  }}
                >
                  <option value="">-- Choose an event to manage --</option>
                  {events.map(ev => (
                    <option key={ev.id} value={ev.id}>
                      {ev.eventType === 0 ? '🍔' : ev.eventType === 1 ? '🎵' : ev.eventType === 2 ? '🎤' : '🎭'} {ev.title}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Add Access Option Form */}
              {selectedEventId && (
                <div className="access-form-container">
                  <h4 className="access-form-title">
                    ➕ Create New Access Option
                  </h4>
                  
                  <div className="access-form-grid">
                    <div className="form-group">
                      <label className="form-label">
                        Access Name <span className="required">*</span>
                      </label>
                      <input 
                        className="form-input"
                        placeholder="e.g., VIP Pass, Early Bird, General Admission" 
                        value={accessForm.name} 
                        onChange={e => setAccessForm({ ...accessForm, name: e.target.value })} 
                      />
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">
                        Price <span className="required">*</span>
                      </label>
                      <div className="price-input-wrapper">
                        <span className="price-prefix">$</span>
                        <input 
                          className="form-input price-input"
                          type="number" 
                          min="0" 
                          step="0.01" 
                          placeholder="0.00" 
                          value={accessForm.price} 
                          onChange={e => setAccessForm({ ...accessForm, price: parseFloat(e.target.value) || 0 })} 
                        />
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label">
                        Type <span className="required">*</span>
                      </label>
                      <select 
                        className="form-select"
                        value={accessForm.accessType} 
                        onChange={e => setAccessForm({ ...accessForm, accessType: Number(e.target.value) })}
                      >
                        <option value={0}>🎟️ Coupon</option>
                        <option value={1}>🛋️ Lounge</option>
                      </select>
                    </div>
                    
                    <button 
                      className="btn-add-access"
                      disabled={!selectedEventId || !accessForm.name} 
                      onClick={addAccess}
                    >
                      ✨ Add Option
                    </button>
                  </div>
                </div>
              )}
              
              {/* Access Options List */}
              <div className="access-options-list">
                <div className="access-options-header">
                  <h4 className="access-options-title">
                    {selectedEventId ? (
                      <>
                        🎫 {events.find(e => e.id === selectedEventId)?.title}
                      </>
                    ) : (
                      '📋 Access Options'
                    )}
                  </h4>
                  {accessOptions.length > 0 && (
                    <span className="access-options-count">
                      {accessOptions.length} {accessOptions.length === 1 ? 'option' : 'options'}
                    </span>
                  )}
                </div>
                
                {accessOptions.length > 0 ? (
                  <div>
                    {accessOptions.map(opt => (
                      <div key={opt.id} className="access-option-card">
                        <div className="access-option-badge">
                          {opt.accessType === 0 ? '🎟️' : '🛋️'}
                        </div>
                        <div className="access-option-details">
                          <div className="access-option-name">{opt.name}</div>
                          <div className="access-option-meta">
                            <span>{opt.accessType === 0 ? 'Coupon' : 'Lounge Access'}</span>
                          </div>
                        </div>
                        <div className="access-option-price">
                          ${Number(opt.price).toFixed(2)}
                        </div>
                        <button 
                          className="btn-remove-access"
                          onClick={() => { 
                            if(confirm(`Remove "${opt.name}" access option?`)) {
                              adminService.removeAccessOption(adminId, opt.id).then(() => { 
                                setMsg('Access option removed successfully! 🗑️'); 
                                loadAccess(selectedEventId!); 
                              });
                            }
                          }}
                        >
                          🗑️ Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="access-empty-state">
                    {selectedEventId ? (
                      <div>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎫</div>
                        No access options created yet. Add your first one above!
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👆</div>
                        Please select an event to manage access options
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
