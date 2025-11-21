// filepath: src/pages/customer/ProfilePage.tsx
import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useBookingStore } from "../../store/bookingStore";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const { bookings, fetchMyBookings } = useBookingStore();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalBookings: 0,
    completed: 0,
    totalSpent: 0,
  });

  // Load user's bookings
  useEffect(() => {
    fetchMyBookings();
  }, []); // keeping same logic, no backend change

  // Compute stats whenever bookings change
  useEffect(() => {
    const completed = bookings.filter((b) => b.status === "COMPLETED");
    const spent = completed.reduce(
      (t, b) => t + Number(b.totalPrice || 0),
      0
    );

    setStats({
      totalBookings: bookings.length,
      completed: completed.length,
      totalSpent: spent,
    });
  }, [bookings]);

  if (!user)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600 text-sm">Loading your profile...</p>
        </div>
      </div>
    );

  const avatarInitial =
    user.firstName?.[0]?.toUpperCase() ||
    user.lastName?.[0]?.toUpperCase() ||
    user.email?.[0]?.toUpperCase() ||
    "U";

  const recentBookings = bookings.slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-10">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* TOP HERO / HEADER */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 via-orange-400 to-amber-400 text-white shadow-xl">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top,_white,_transparent_60%)]" />
          <div className="relative px-6 py-8 sm:px-10 sm:py-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] font-semibold text-orange-100">
                Profile Overview
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold">
                Hi, {user.firstName}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-orange-50 max-w-xl">
                Manage your account, view booking stats, and keep track of how
                much you've explored on two wheels. 🚴‍♂️
              </p>
            </div>

            <div className="mt-4 sm:mt-0 flex flex-col items-end gap-3">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-white/10 border border-white/40 flex items-center justify-center text-2xl sm:text-3xl font-bold shadow-lg">
                  {avatarInitial}
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm sm:text-base">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-xs sm:text-sm text-orange-100 truncate max-w-[180px]">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs sm:text-sm font-medium shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
                Member since{" "}
                {new Date(user.createdAt).toLocaleDateString("en-IN", {
                  month: "short",
                  year: "numeric",
                })}
              </div>
            </div>
          </div>
        </section>

        {/* STATS CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="relative overflow-hidden rounded-2xl bg-white shadow-md border border-gray-100 px-5 py-4">
            <div className="absolute -top-4 -right-6 h-16 w-16 rounded-full bg-orange-100 opacity-40" />
            <p className="text-xs font-medium text-gray-500">Total Bookings</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {stats.totalBookings}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              All bookings you&apos;ve made so far.
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-white shadow-md border border-gray-100 px-5 py-4">
            <div className="absolute -top-4 -right-6 h-16 w-16 rounded-full bg-blue-100 opacity-40" />
            <p className="text-xs font-medium text-gray-500">
              Completed Rentals
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {stats.completed}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Successful trips you&apos;ve completed.
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-white shadow-md border border-gray-100 px-5 py-4">
            <div className="absolute -top-4 -right-8 h-20 w-20 rounded-full bg-amber-100 opacity-60" />
            <p className="text-xs font-medium text-gray-500">Total Spent</p>
            <p className="mt-2 text-3xl font-bold text-orange-600">
              ₹
              {Number(stats.totalSpent).toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Across all completed bookings.
            </p>
          </div>
        </section>

        {/* PROFILE DETAILS */}
        <section className="bg-white rounded-2xl shadow-md border border-gray-100">
          <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900">
              Profile Information
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-medium text-orange-700">
              Personal
            </span>
          </div>

          <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Full Name
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {user.firstName} {user.lastName}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Email
              </p>
              <p className="mt-1 text-sm text-gray-900 break-words">
                {user.email}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Phone
              </p>
              <p className="mt-1 text-sm text-gray-900">
                {user.phone || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                User ID
              </p>
              <p className="mt-1 text-xs sm:text-sm text-gray-900 font-mono break-all">
                {user.id}
              </p>
            </div>
          </div>
        </section>

        {/* RECENT ACTIVITY + ACTIONS */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent bookings */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-md border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm sm:text-lg font-semibold text-gray-900">
                Recent Bookings
              </h2>
              <button
                onClick={() => navigate("/my-bookings")}
                className="text-xs sm:text-sm font-medium text-orange-600 hover:text-orange-500"
              >
                View all →
              </button>
            </div>

            <div className="px-6 py-4">
              {recentBookings.length === 0 ? (
                <div className="py-6 text-center text-sm text-gray-500">
                  No bookings yet. Start your first ride!
                  <div className="mt-4">
                    <button
                      onClick={() => navigate("/bikes")}
                      className="inline-flex items-center px-4 py-2 rounded-lg bg-orange-600 text-white text-xs sm:text-sm font-medium hover:bg-orange-700"
                    >
                      Browse Bikes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentBookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600 text-lg font-semibold">
                          {b.bike?.name?.[0] || "B"}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {b.bike?.name || "Bike"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(b.startDate).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                              }
                            )}{" "}
                            –{" "}
                            {new Date(b.endDate).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span className="text-xs font-semibold text-gray-900">
                          ₹{Number(b.totalPrice || 0).toLocaleString("en-IN")}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            b.status === "CONFIRMED"
                              ? "bg-green-100 text-green-700"
                              : b.status === "CANCELLED"
                              ? "bg-red-100 text-red-700"
                              : b.status === "COMPLETED"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
              <h3 className="text-sm font-semibold text-gray-900">
                Quick Actions
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Manage your bookings and explore more rides.
              </p>

              <div className="mt-4 space-y-3">
                <button
                  onClick={() => navigate("/my-bookings")}
                  className="w-full rounded-lg bg-blue-600 text-white text-sm font-semibold py-2.5 hover:bg-blue-700 transition-colors"
                >
                  View My Bookings
                </button>

                <button
                  onClick={() => navigate("/bikes")}
                  className="w-full rounded-lg border border-gray-300 text-sm font-semibold py-2.5 text-gray-800 hover:bg-gray-50 transition-colors"
                >
                  Browse Bikes
                </button>

                <button
                  onClick={() => navigate("/support")}
                  className="w-full rounded-lg border border-orange-200 bg-orange-50 text-sm font-semibold py-2.5 text-orange-700 hover:bg-orange-100 transition-colors"
                >
                  Contact Support
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-md border border-red-100 p-5">
              <h3 className="text-sm font-semibold text-red-700">
                Account & Security
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Log out safely when you&apos;re done using the platform.
              </p>
              <button
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="mt-4 w-full rounded-lg bg-red-600 text-white text-sm font-semibold py-2.5 hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
