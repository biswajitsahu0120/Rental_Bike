import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CustomerLayout } from './layouts/CustomerLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { ProtectedRoute, AdminRoute } from './components/common/ProtectedRoute';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import ActiveRentalsPage from "./pages/admin/ActiveRentalsPage";
import RevenuePage from "./pages/admin/RevenuePage";


// Customer Pages
import HomePage from './pages/customer/HomePage';
import BikesPage from './pages/customer/BikesPage';
import BikeDetailPage from './pages/customer/BikeDetailPage';
import BookingPage from './pages/customer/BookingPage';
import BookingDetailsPage from './pages/customer/BookingDetailsPage';
import LoginPage from './pages/customer/LoginPage';
import RegisterPage from './pages/customer/RegisterPage';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import MyBookingsPage from "./pages/customer/MyBookingsPage";
import ProfilePage from "./pages/customer/ProfilePage";
import SupportPage from "./pages/customer/SupportPage";


// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import BikesManagementPage from './pages/admin/BikesManagementPage';
import BookingsManagementPage from './pages/admin/BookingsManagementPage';
import TestAdminPage from './pages/admin/TestAdminPage';

function App() {
  const { accessToken, getCurrentUser } = useAuthStore();

  useEffect(() => {
    // Try to get current user if we have a token
    if (accessToken) {
      getCurrentUser().catch(() => {
        // Token might be expired, user will be redirected to login
      });
    }
  }, [accessToken, getCurrentUser]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Customer Routes */}
        <Route path="/" element={<CustomerLayout />}>
          <Route index element={<HomePage />} />
          <Route path="bikes" element={<BikesPage />} />
          <Route path="bikes/:id" element={<BikeDetailPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="support" element={<ProtectedRoute><SupportPage /></ProtectedRoute>} />

          {/* Protected Routes */}
          <Route path="booking/:id" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
          <Route path="bookings/:id" element={<ProtectedRoute><BookingDetailsPage /></ProtectedRoute>} />
          <Route path="my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
          <Route path="dashboard" element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />

          {/* Account Routes (nested) */}
          <Route path="account" element={<ProtectedRoute />}>
            <Route index element={<CustomerDashboard />} />
            <Route path="bookings" element={<MyBookingsPage />} />
            <Route path="bookings/:id" element={<BookingDetailsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>


        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="test" element={<TestAdminPage />} />
          <Route path="login" element={<AdminLoginPage />} />

          {/* Protected Admin Pages */}
          <Route element={<AdminRoute />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="bikes" element={<BikesManagementPage />} />
            <Route path="bookings" element={<BookingsManagementPage />} />

            {/* 🆕 Add these inside AdminRoute */}
            <Route path="/admin/active-rentals" element={<ActiveRentalsPage />} />
            <Route path="revenue" element={<RevenuePage />} />
          </Route>

          {/* Default redirect */}
          <Route index element={<Navigate to="/admin/login" replace />} />
        </Route>


        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

