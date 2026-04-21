import React, { useEffect, useState, useMemo } from 'react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import { StatCard } from '../components/dashboard/StatCard';
import { adminService } from '../services/adminService';
import { eventService } from '../services/eventService';
import { useAuthStore } from '../hooks/useAuthStore';
import type { EventCreateDTO, EventSummary, CreateEventAccessOptionDTO } from '../types/api';

// Dashboard clone using only existing backend capabilities.

export default function AdminDashboardV2() {
  const { userId } = useAuthStore();
  const adminId = userId!;

  const [events, setEvents] = useState<EventSummary[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [accessOptions, setAccessOptions] = useState<any[]>([]);
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState('');
  const [filter, setFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<number | 'all'>('all');

  const [form, setForm] = useState<EventCreateDTO>({
    title: '', description: '', location: '', eventDate: '', eventType: 0, createdByAdminId: adminId
  });
  const [accessForm, setAccessForm] = useState<CreateEventAccessOptionDTO>({ name: '', price: 0, accessType: 0 });

  const loadEvents = () => eventService.allEvents().then(setEvents).catch(() => setMsg('Failed loading events'));
  const loadAccess = (eventId: number) => eventService.accessOptions(eventId).then(setAccessOptions).catch(() => setAccessOptions([]));

  useEffect(() => { loadEvents(); }, []);

  const filteredEvents = useMemo(() => events.filter(e => {
    const matchesSearch = !filter || e.title.toLowerCase().includes(filter.toLowerCase());
    const matchesType = typeFilter === 'all' || e.eventType === undefined || e.eventType === null || e.eventType.toString() === typeFilter.toString();
    return matchesSearch && matchesType;
  }), [events, filter, typeFilter]);

  const stats = useMemo(() => ({
    total: events.length,
    upcoming: events.filter(e => new Date(e.eventDate) > new Date()).length,
    today: events.filter(e => new Date(e.eventDate).toDateString() === new Date().toDateString()).length,
    creators: new Set(events.map(e => e.createdBy || 'Unknown')).size
  }), [events]);

  const createEvent = async () => {
    if (!form.title || !form.eventDate) return;
    setCreating(true);
    try {
      await adminService.createEvent({ ...form, createdByAdminId: adminId });
      setMsg('Event created');
      setForm({ title: '', description: '', location: '', eventDate: '', eventType: 0, createdByAdminId: adminId });
      loadEvents();
    } catch { setMsg('Create failed'); } finally { setCreating(false); }
  };

  const addAccess = async () => {
    if (!selectedEventId) return;
    try {
      await adminService.addAccessOption(adminId, selectedEventId, accessForm);
      setMsg('Access option added');
      setAccessForm({ name: '', price: 0, accessType: 0 });
      loadAccess(selectedEventId);
    } catch { setMsg('Add access failed'); }
  };

  return (
    <DashboardLayout
      title="Admin Dashboard"
      actions={(
        <>
          <input placeholder="Search events" value={filter} onChange={e => setFilter(e.target.value)} />
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
            <option value="all">All Types</option>
            <option value={0}>Food</option>
            <option value={1}>Concert</option>
            <option value={2}>StandUp</option>
            <option value={3}>Theatre</option>
          </select>
        </>
      )}
    >
      <div className="dashboard-grid">
        <StatCard label="Total Events" value={stats.total} accent="blue" />
        <StatCard label="Upcoming" value={stats.upcoming} accent="green" />
        <StatCard label="Today" value={stats.today} accent="purple" />
        <StatCard label="Creators" value={stats.creators} accent="orange" />
      </div>

      <div className="dashboard-panels">
        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <h3 className="section-title">Create Event</h3>
            <div style={{ display: 'grid', gap: '.5rem', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))' }}>
              <input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              <input placeholder="Location" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
              <input type="datetime-local" value={form.eventDate} onChange={e => setForm({ ...form, eventDate: e.target.value })} />
              <select value={form.eventType} onChange={e => setForm({ ...form, eventType: Number(e.target.value) })}>
                <option value={0}>Food</option>
                <option value={1}>Concert</option>
                <option value={2}>StandUp</option>
                <option value={3}>Theatre</option>
              </select>
            </div>
            <textarea placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ width: '100%', minHeight: 80 }} />
            <button disabled={creating} onClick={createEvent}>{creating ? 'Creating...' : 'Create Event'}</button>
          </div>
          <div>
            <h3 className="section-title">Events</h3>
            <table className="list-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>By</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map(ev => (
                  <tr key={ev.id} style={{ background: selectedEventId === ev.id ? '#eef5ff' : undefined }}>
                    <td>{ev.title}</td>
                    <td>{new Date(ev.eventDate).toLocaleString()}</td>
                    <td><span className="badge">{ev.eventType || 'Type'}</span></td>
                    <td>{ev.createdBy || '—'}</td>
                    <td style={{ display: 'flex', gap: '.25rem' }}>
                      <button style={{ padding: '.25rem .5rem' }} onClick={() => { setSelectedEventId(ev.id); loadAccess(ev.id); }}>Select</button>
                      <button style={{ padding: '.25rem .5rem', background: '#b91c1c' }} onClick={() => {
                        adminService.deleteEvent(adminId, ev.id).then(() => { setMsg('Deleted'); loadEvents(); if (selectedEventId === ev.id) { setSelectedEventId(null); setAccessOptions([]); } });
                      }}>Del</button>
                    </td>
                  </tr>
                ))}
                {filteredEvents.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '1rem', color: '#666' }}>No events found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
          <h3 className="section-title">Access Options {selectedEventId && <span className="pill">Event #{selectedEventId}</span>}</h3>
          {selectedEventId ? (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                <input placeholder="Name" value={accessForm.name} onChange={e => setAccessForm({ ...accessForm, name: e.target.value })} />
                <input type="number" placeholder="Price" value={accessForm.price ?? 0} onChange={e => setAccessForm({ ...accessForm, price: Number(e.target.value) })} />
                <select value={accessForm.accessType} onChange={e => setAccessForm({ ...accessForm, accessType: Number(e.target.value) })}>
                  <option value={0}>Coupon</option>
                  <option value={1}>Lounge</option>
                </select>
                <button onClick={addAccess}>Add Option</button>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '.35rem', maxHeight: 260, overflow: 'auto' }}>
                {accessOptions.map(opt => (
                  <li key={opt.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8f9fb', padding: '.5rem .6rem', borderRadius: 6 }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <strong style={{ fontSize: '.85rem' }}>{opt.name}</strong>
                      {opt.price != null && <small style={{ color: '#555' }}>${opt.price}</small>}
                    </div>
                    <button style={{ background: '#b91c1c', padding: '.25rem .55rem' }} onClick={() => {
                      adminService.removeAccessOption(adminId, opt.id).then(() => { setMsg('Removed'); loadAccess(selectedEventId); });
                    }}>X</button>
                  </li>
                ))}
                {accessOptions.length === 0 && <li style={{ color: '#666', fontSize: '.8rem' }}>No access options</li>}
              </ul>
            </>
          ) : (
            <p style={{ color: '#666' }}>Select an event to manage its access options.</p>
          )}
        </section>
      </div>
      {msg && <p>{msg}</p>}
    </DashboardLayout>
  );
}
