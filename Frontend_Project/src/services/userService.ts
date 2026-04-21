import http from './http';
import type { UserCreateDTO, UserAccessOptionAssignDTO } from '../types/api';
import type { AxiosResponse } from 'axios';

export const userService = {
  register: (dto: UserCreateDTO) => http.post('/User/Register', dto).then((r: AxiosResponse) => r.data),
  joinEvent: (userId: number, eventId: number) =>
    http.post(`/User/JoinEvent/${eventId}`, null, { params: { userId } }).then((r: AxiosResponse) => r.data),
  joinedEvents: (userId: number) => http.get('/User/JoinedEvents', { params: { userId } }).then((r: AxiosResponse) => r.data),
  assignAccessOption: (dto: UserAccessOptionAssignDTO) => http.post('/User/AssignAccessOption', dto).then((r: AxiosResponse) => r.data)
};
