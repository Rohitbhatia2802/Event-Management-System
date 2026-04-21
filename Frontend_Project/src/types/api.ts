// DTO type definitions matching backend
// Backend EventCreateDTO expects these fields
export interface EventCreateDTO {
  title: string;
  description: string;
  location: string;
  eventDate: string; // single date/time
  eventType: number; // enum value (0 Food, 1 Concert, 2 StandUp, 3 Theatre)
  createdByAdminId: number;
}

export interface CreateEventAccessOptionDTO {
  name: string;
  price?: number;
  accessType: number; // 0 Coupon, 1 Lounge
}

export interface UserCreateDTO {
  name: string;
  email: string;
  isAdmin: boolean;
}

export interface LoginDTO {
  email: string;
}

export interface UserAccessOptionAssignDTO {
  userId: number;
  eventName: string;
  accessOptionName: string;
}

export interface EventSummary {
  id: number;
  title: string;
  description: string;
  location: string;
  eventDate: string;
  eventType?: string;
  createdBy?: string;
}

export interface AccessOption {
  id: number;
  name: string;
  price: number;
  quota: number;
}

export interface AuthResponse {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'User';
  token: string;
}
