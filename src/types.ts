export interface Room {
  id: number;
  name: string;
  description?: string;
  capacity: number;
  location?: string;
  facilities?: string;
  isAvailable: boolean;
}

export interface Booking {
  id: number;
  userId: number;
  userName: string;
  roomId: number;
  roomName: string;
  purpose: string;
  startTime: string;
  endTime: string;
  status: string;
  notes?: string;
  createdAt: string;
}

export interface CreateBookingDto {
  roomId: number;
  purpose: string;
  startTime: string;
  endTime: string;
  notes?: string;
}

export interface UpdateBookingDto {
  purpose?: string;
  startTime?: string;
  endTime?: string;
  notes?: string;
}

export interface UpdateBookingStatusDto {
  status: string;
  reason?: string;
}

export interface BookingFilterDto {
  status?: string;
  roomId?: number;
  userId?: number;
  startDate?: string;
  endDate?: string;
  searchTerm?: string;
  sortBy?: string;
  sortOrder?: string;
}

export interface BookingStatusHistory {
  id: number;
  bookingId: number;
  oldStatus: string;
  newStatus: string;
  reason?: string;
  changedByUserId?: number;
  changedByUserName?: string;
  changedAt: string;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  id: number;
  fullName: string;
  email: string;
  role: string;
  token: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  fullName: string;
  email: string;
  password: string;
}
