export type UserRole = 'CUSTOMER' | 'ADMIN';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Bike {
  id: string;
  name: string;
  model: string;
  category: string; // Bike 200cc, Bike 150cc, Scooty, Electric, Other
  engineCC: string;
  registrationNo: string;
  registrationDate: string;
  fuelType: string;
  condition: string;
  dailyRent: number;
  weeklyRent: number;
  monthlyRent: number;
  available: boolean;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  bikeId: string;
  bike?: Bike;
  user?: User;
  startDate: string;
  endDate: string;
  totalDays: number;
  totalPrice: number;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: { field: string; message: string }[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface CreateBookingRequest {
  bikeId: string;
  startDate: string;
  endDate: string;
  notes?: string;
}

export interface CreateBikeRequest {
  name: string;
  model: string;
  category: string;
  engineCC: string;
  registrationNo: string;
  registrationDate: string;
  fuelType: string;
  condition: string;
  dailyRent: number;
  weeklyRent: number;
  monthlyRent: number;
  imageUrl?: string;
}

export interface DashboardStats {
  totalBookings: number;
  activeRentals: number;
  availableBikes: number;
  revenueThisMonth: number;
}

