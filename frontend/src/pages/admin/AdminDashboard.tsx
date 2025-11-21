import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useBikeStore } from '../../store/bikeStore';
import { useBookingStore } from '../../store/bookingStore';
import StatCard from "../../components/admin/StatCard";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { bikes, fetchBikes } = useBikeStore();
  const { bookings, fetchAllBookings } = useBookingStore();

  const [stats, setStats] = useState({
    totalBookings: 0,
    activeRentals: 0,
    availableBikes: 0,
    totalRevenue: 0,
  });

  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check admin auth
  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/admin/login');
      return;
    }
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      await Promise.all([
        fetchBikes(),
        fetchAllBookings(),
      ]);

      setIsLoading(false);
    } catch (error) {
      setError('Failed to load dashboard data');
      setIsLoading(false);
    }
  };

  // Compute summary stats
  useEffect(() => {
    if (bikes.length > 0 || bookings.length > 0) {
      const now = new Date();

      const activeRentals = bookings.filter(
        b =>
          b.status === 'CONFIRMED' &&
          new Date(b.startDate) <= now &&
          new Date(b.endDate) >= now
      ).length;

      const availableBikes = bikes.filter(b => b.available).length;

      const totalRevenue = bookings
        .filter(b => b.status !== 'CANCELLED')
        .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

      setStats({
        totalBookings: bookings.length,
        activeRentals,
        availableBikes,
        totalRevenue,
      });

      const recent = [...bookings]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);

      setRecentBookings(recent);
    }
  }, [bikes, bookings]);

  // Helpers
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  // Loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* HEADER */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
            <p className="text-xs text-gray-500">Overview of bookings, bikes and revenue</p>
          </div>

          <div className="flex items-center gap-4">
            {user && (
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center text-sm font-semibold">
                  {user.firstName?.[0]}
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium">{user.firstName} {user.lastName}</p>
                  <p className="text-xs text-gray-500">Admin</p>
                </div>
              </div>
            )}

            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">

        {/* ERROR */}
        {error && (
          <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* TOP CARDS - NOW CLICKABLE */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Total Bookings */}
          <StatCard
            title="Total Bookings"
            value={stats.totalBookings}
            bgColor="bg-blue-50"
            onClick={() => navigate("/admin/dashboard")}
            icon={<svg className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v11a1 1 0 001 1h12a1 1 0 001-1V7a2 2 0 00-2-2h-2" />
            </svg>}
          />

          {/* Active Rentals */}
          <StatCard
            title="Active Rentals"
            value={stats.activeRentals}
            bgColor="bg-green-50"
            onClick={() => navigate("/admin/active-rentals")}
            icon={<svg className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>}
          />

          {/* Available Bikes */}
          <StatCard
            title="Available Bikes"
            value={stats.availableBikes}
            bgColor="bg-orange-50"
            onClick={() => navigate("/admin/bikes")}
            icon={<svg className="h-6 w-6 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>}
          />

          {/* Total Revenue */}
          <StatCard
            title="Total Revenue"
            value={`₹${stats.totalRevenue.toLocaleString("en-IN")}`}
            bgColor="bg-purple-50"
            onClick={() => navigate("/admin/revenue")}
            icon={<svg className="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2" />
            </svg>}
          />

        </section>

        {/* RECENT BOOKINGS + QUICK ACTIONS */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Recent Bookings */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border overflow-hidden">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Recent Bookings</h2>
                <p className="text-xs text-gray-500">Latest 5 bookings from customers</p>
              </div>
              <button
                onClick={() => navigate('/admin/bookings')}
                className="text-sm font-medium text-orange-600 hover:text-orange-500"
              >
                View all →
              </button>
            </div>

            <div className="px-6 py-4">
              {recentBookings.length === 0 ? (
                <div className="py-10 text-center text-gray-500">No bookings yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-4 py-3 text-left font-semibold">Customer</th>
                        <th className="px-4 py-3 text-left font-semibold">Bike</th>
                        <th className="px-4 py-3 text-left font-semibold">Duration</th>
                        <th className="px-4 py-3 text-left font-semibold">Status</th>
                        <th className="px-4 py-3 text-right font-semibold">Amount</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {recentBookings.map(booking => (
                        <tr key={booking.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <p className="font-medium">
                              {booking.user ? booking.user.firstName + " " + booking.user.lastName : "N/A"}
                            </p>
                            <p className="text-xs text-gray-500">{booking.user?.email}</p>
                          </td>

                          <td className="px-4 py-3">
                            <p className="font-medium">{booking.bike?.name}</p>
                            <p className="text-xs text-gray-500">{booking.bike?.model}</p>
                          </td>

                          <td className="px-4 py-3">
                            {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
                            <p className="text-xs text-gray-500">
                              {booking.totalDays ? `${booking.totalDays} days` : ""}
                            </p>
                          </td>

                          <td className="px-4 py-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
                              {booking.status}
                            </span>
                          </td>

                          <td className="px-4 py-3 text-right font-semibold">
                            ₹{Number(booking.totalPrice || 0).toLocaleString("en-IN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border p-6">
              <h3 className="text-sm font-semibold mb-4">Quick Actions</h3>

              <div className="space-y-3">

                <button
                  onClick={() => navigate('/admin/bikes')}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl border hover:border-orange-500 hover:bg-orange-50 text-sm font-medium"
                >
                  <span>Add / Manage Bikes</span>
                  <span className="text-orange-500">→</span>
                </button>

                <button
                  onClick={() => navigate('/admin/bookings')}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl border hover:border-orange-500 hover:bg-orange-50 text-sm font-medium"
                >
                  <span>View All Bookings</span>
                  <span className="text-orange-500">→</span>
                </button>

                <button
                  onClick={() => navigate('/')}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl border hover:border-orange-500 hover:bg-orange-50 text-sm font-medium"
                >
                  <span>Open Customer Site</span>
                  <span className="text-orange-500">→</span>
                </button>

              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border p-5 text-sm text-gray-700">
              <h4 className="font-semibold mb-2">System snapshot</h4>
              <p>
                You have <span className="font-semibold">{stats.availableBikes} bikes</span> available and
                <span className="font-semibold"> {stats.activeRentals} active rentals</span>.
              </p>
            </div>
          </div>

        </section>
      </main>
    </div>
  );
}
