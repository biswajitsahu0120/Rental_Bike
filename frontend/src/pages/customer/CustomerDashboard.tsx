import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useBookingStore } from "../../store/bookingStore";

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { bookings, fetchMyBookings, isLoading } = useBookingStore();

  const [stats, setStats] = useState({
    totalBookings: 0,
    activeRentals: 0,
    completedBookings: 0,
    totalSpent: 0,
  });

  useEffect(() => {
    if (user) fetchMyBookings();
  }, [user]);

  useEffect(() => {
    if (bookings.length > 0) {
      const now = new Date();

      const activeRentals = bookings.filter(
        (b) =>
          b.status === "CONFIRMED" &&
          new Date(b.startDate) <= now &&
          new Date(b.endDate) >= now
      ).length;

      const completedBookings = bookings.filter(
        (b) => b.status === "COMPLETED"
      ).length;

      const totalSpent = bookings
        .filter((b) => b.status !== "CANCELLED")
        .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

      setStats({
        totalBookings: bookings.length,
        activeRentals,
        completedBookings,
        totalSpent,
      });
    }
  }, [bookings]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CONFIRMED":
        return "bg-green-100 text-green-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "COMPLETED":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const recentBookings = bookings.slice(0, 5);

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white py-10 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900">
            Welcome back, {user?.firstName}! 👋
          </h1>
          <p className="text-gray-600 mt-2 text-lg">
            Here is your rental overview and recent activity.
          </p>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: "Total Bookings", value: stats.totalBookings, icon: "📘" },
            { label: "Active Rentals", value: stats.activeRentals, icon: "🟢" },
            { label: "Completed", value: stats.completedBookings, icon: "🏁" },
            {
              label: "Total Spent",
              value: `₹${stats.totalSpent.toLocaleString()}`,
              icon: "💰",
            },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all border border-gray-100"
            >
              <div className="flex items-center gap-4">
                <div className="text-4xl">{stat.icon}</div>
                <div>
                  <p className="text-gray-500 text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden mb-12">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-5">
            <h2 className="text-xl font-bold">Profile Information</h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <ProfileField label="Full Name" value={`${user?.firstName} ${user?.lastName}`} />
            <ProfileField label="Email Address" value={user?.email} />
            <ProfileField label="Phone Number" value={user?.phone} />
            <ProfileField
              label="Member Since"
              value={user?.createdAt ? formatDate(user?.createdAt) : "N/A"}
            />
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white shadow-md border border-gray-100 rounded-2xl">
          <div className="flex justify-between items-center px-6 py-4 border-b">
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Bookings
            </h2>
            <button
              onClick={() => navigate("/my-bookings")}
              className="text-orange-600 font-medium hover:text-orange-700"
            >
              View all →
            </button>
          </div>

          <div className="px-6 py-4">
            {recentBookings.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No bookings yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex justify-between items-center py-3 border-b last:border-none"
                  >
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">
                        {booking.bike?.name}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {formatDate(booking.startDate)} →{" "}
                        {formatDate(booking.endDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                      <span className="font-semibold text-gray-900">
                        ₹{booking.totalPrice.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <ActionCard
            title="Browse Bikes"
            desc="Find your perfect ride"
            icon="🏍️"
            onClick={() => navigate("/bikes")}
          />
          <ActionCard
            title="Bookings"
            desc="View all your rentals"
            icon="📖"
            onClick={() => navigate("/my-bookings")}
          />
          <ActionCard
            title="Support"
            desc="Get help anytime"
            icon="💬"
            onClick={() => navigate("/support")}
          />
        </div>
      </div>
    </div>
  );
}

/* Reusable Component – Profile Field */
function ProfileField({ label, value }: any) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-gray-900 font-semibold mt-1">{value}</p>
    </div>
  );
}

/* Reusable Component – Action Card */
function ActionCard({ title, desc, icon, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className="bg-white w-full p-6 text-left rounded-2xl shadow-lg hover:shadow-xl transition border border-gray-100"
    >
      <div className="text-4xl mb-2">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500">{desc}</p>
    </button>
  );
}
