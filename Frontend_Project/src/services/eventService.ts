import http from './http';
import type { AxiosResponse } from 'axios';
import type { EventSummary } from '../types/api';

export const eventService = {
  eventTypes: () => http.get('/Event/EventTypes').then((r: AxiosResponse) => r.data as { id: number; name: string }[]),
  allEvents: () => http.get('/Event/AllEvents').then((r: AxiosResponse) => r.data as EventSummary[]),
  eventById: (eventId: number) => http.get('/Event/EventById', { params: { eventId } }).then((r: AxiosResponse) => r.data as EventSummary),
  accessOptions: (eventId: number) => http.get('/Event/AccessOptions', { params: { eventId } }).then((r: AxiosResponse) => r.data)
};
