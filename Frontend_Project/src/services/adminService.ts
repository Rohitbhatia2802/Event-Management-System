import http from './http';
import type { EventCreateDTO, CreateEventAccessOptionDTO } from '../types/api';
import type { AxiosResponse } from 'axios';

export const adminService = {
  createEvent: (dto: EventCreateDTO) => http.post('/Admin/CreateEvent', dto).then((r: AxiosResponse) => r.data),
  updateEvent: (adminId: number, eventId: number, dto: EventCreateDTO) =>
    http.put(`/Admin/UpdateEvent/${eventId}`, dto, { params: { adminId } }).then((r: AxiosResponse) => r.data),
  deleteEvent: (adminId: number, eventId: number) =>
    http.delete(`/Admin/DeleteEvent/${eventId}`, { params: { adminId } }).then((r: AxiosResponse) => r.data),
  addAccessOption: (adminId: number, eventId: number, dto: CreateEventAccessOptionDTO) =>
    http.post(`/Admin/AddAccessOption/${eventId}`, dto, { params: { adminId } }).then((r: AxiosResponse) => r.data),
  removeAccessOption: (adminId: number, accessOptionId: number) =>
    http.delete(`/Admin/RemoveAccessOption/${accessOptionId}`, { params: { adminId } }).then((r: AxiosResponse) => r.data)
};
