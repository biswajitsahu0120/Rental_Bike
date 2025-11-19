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
  hourlyRent: number;
  dailyRent: number;
  weeklyRent: number;
  monthlyRent: number;
  available: boolean;
  images: string[];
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
  totalHours?: number;
  totalDays: number;
  totalPrice: number;
  rentalType: string;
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
  hourlyRent: number;
  dailyRent: number;
  weeklyRent: number;
  monthlyRent: number;
  images?: string[];
}

export interface DashboardStats {
  totalBookings: number;
  activeRentals: number;
  availableBikes: number;
  revenueThisMonth: number;
}

