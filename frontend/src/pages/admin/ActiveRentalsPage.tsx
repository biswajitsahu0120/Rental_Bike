// filepath: src/pages/admin/ActiveRentalsPage.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBookingStore } from "../../store/bookingStore";
import { useAuthStore } from "../../store/authStore";
import { bookingApi } from "../../api/booking.api";

type Booking = {
  id: string;
  status: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  totalPrice: number | string;
  totalDays?: number;
  notes?: string | null;
  user?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    createdAt?: string;
  };
  bike?: {
    id?: string;
    name?: string;
    model?: string;
    registrationNo?: string;
  };
};

export default function ActiveRentalsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { bookings, fetchAllBookings, isLoading } = useBookingStore();

  const [search, setSearch] = useState("");
  const [bikeModelFilter, setBikeModelFilter] = useState<string>("all");
  const [showOverdueOnly, setShowOverdueOnly] = useState(false);

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Extend rental modal
  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);
  const [extendBooking, setExtendBooking] = useState<Booking | null>(null);
  const [extendEndDate, setExtendEndDate] = useState<string>("");

  // Customer profile modal
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [customerForModal, setCustomerForModal] = useState<Booking["user"] | null>(null);

  useEffect(() => {
    // Admin guard
    if (user && user.role !== "ADMIN") {
      navigate("/admin/login");
      return;
    }
    fetchAllBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Helper: date boundaries
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );

  const normalizeDate = (value: string | Date) =>
    value instanceof Date ? value : new Date(value);

  const isOverdue = (b: Booking) => {
    const end = normalizeDate(b.endDate);
    return b.status === "CONFIRMED" && end < now;
  };

  const isReturningToday = (b: Booking) => {
    const end = normalizeDate(b.endDate);
    return (
      end.getFullYear() === now.getFullYear() &&
      end.getMonth() === now.getMonth() &&
      end.getDate() === now.getDate()
    );
  };

  // 1. Today's active rentals only
  const todaysActive: Booking[] = useMemo(() => {
    return bookings.filter((b: Booking) => {
      if (b.status !== "CONFIRMED") return false;
      const start = normalizeDate(b.startDate);
      const end = normalizeDate(b.endDate);
      // "today between startDate and endDate (inclusive)"
      const overlapsToday = start <= endOfToday && end >= startOfToday;
      return overlapsToday;
    });
  }, [bookings, startOfToday, endOfToday]);

  // 5. Search + filters
  const filteredRentals: Booking[] = useMemo(() => {
    return todaysActive.filter((b) => {
      const fullName = `${b.user?.firstName || ""} ${b.user?.lastName || ""}`
        .toLowerCase()
        .trim();
      const searchOk = !search || fullName.includes(search.toLowerCase().trim());

      const model = (b.bike?.model || "").toLowerCase();
      const modelOk =
        bikeModelFilter === "all" ||
        model === bikeModelFilter.toLowerCase();

      const overdueOk = !showOverdueOnly || isOverdue(b);

      return searchOk && modelOk && overdueOk;
    });
  }, [todaysActive, search, bikeModelFilter, showOverdueOnly]);

  // Unique bike models for filter
  const bikeModels = useMemo(() => {
    const set = new Set<string>();
    todaysActive.forEach((b) => {
      if (b.bike?.model) set.add(b.bike.model);
    });
    return Array.from(set);
  }, [todaysActive]);

  // 4. Summary stats
  const summary = useMemo(() => {
    const totalActive = todaysActive.length;
    const totalRevenue = todaysActive.reduce(
      (sum, b) => sum + Number(b.totalPrice || 0),
      0
    );
    const overdueCount = todaysActive.filter(isOverdue).length;
    return { totalActive, totalRevenue, overdueCount };
  }, [todaysActive]);

  // Helpers
  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const formatTime = (dateString: string) =>
    new Date(dateString).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const computeDurationDays = (b: Booking) => {
    if (b.totalDays) return b.totalDays;
    const start = normalizeDate(b.startDate);
    const end = normalizeDate(b.endDate);
    const diffMs = end.getTime() - start.getTime();
    const days = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
    return days;
  };

  const getStatusBadgeClass = (b: Booking) => {
    if (isOverdue(b)) return "bg-red-100 text-red-700 border-red-200";
    if (isReturningToday(b)) return "bg-orange-100 text-orange-700 border-orange-200";
    return "bg-green-100 text-green-700 border-green-200";
  };

  const getStatusLabel = (b: Booking) => {
    if (isOverdue(b)) return "Overdue";
    if (isReturningToday(b)) return "Returning Today";
    return "On Time";
  };

  const getAmountLabel = (b: Booking) => {
    if (isOverdue(b)) return "Amount due";
    if (isReturningToday(b)) return "Amount (today)";
    return "Amount (future)";
  };

  // 3.a Mark as Returned
  const handleMarkReturned = async (booking: Booking) => {
    if (!confirm("Mark this rental as returned (COMPLETED)?")) return;
    try {
      setUpdatingId(booking.id);
      await bookingApi.updateBookingStatus(booking.id, "COMPLETED");
      await fetchAllBookings();
    } catch (err) {
      console.error("Failed to mark as returned", err);
      alert("Failed to update booking status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // 3.b Extend rental (front-end modal + TODO for API)
  const openExtendModal = (booking: Booking) => {
    setExtendBooking(booking);
    setExtendEndDate(booking.endDate.slice(0, 10)); // yyyy-MM-dd
    setIsExtendModalOpen(true);
  };

  const handleExtendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendBooking || !extendEndDate) return;

    try {
      setUpdatingId(extendBooking.id);

      // API call to extend rental
      await bookingApi.extendBooking(extendBooking.id, extendEndDate);

      alert("Rental extended successfully!");

      setIsExtendModalOpen(false);

      // Refresh the updated rentals list
      fetchAllBookings();
    } catch (err) {
      console.error("Failed to extend rental", err);
      alert("Failed to extend the rental.");
    } finally {
      setUpdatingId(null);
    }
  };


  // 3.c View customer profile (modal)
  const openCustomerModal = (booking: Booking) => {
    setCustomerForModal(booking.user || null);
    setIsCustomerModalOpen(true);
  };

  const closeCustomerModal = () => {
    setIsCustomerModalOpen(false);
    setCustomerForModal(null);
  };

  // 3.d View bike details
  const handleViewBikeDetails = (booking: Booking) => {
    if (booking.bike?.id) {
      navigate(`/bikes/${booking.bike.id}`);
    } else {
      alert("Bike details not available for this booking.");
    }
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="h-6 w-40 bg-gray-200 rounded-md animate-pulse" />
              <div className="h-3 w-64 bg-gray-100 rounded-md mt-2 animate-pulse" />
            </div>
            <div className="h-9 w-28 bg-gray-200 rounded-md animate-pulse" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-3 animate-pulse"
              >
                <div className="h-4 w-24 bg-gray-100 rounded-md" />
                <div className="h-6 w-16 bg-gray-200 rounded-md" />
                <div className="h-3 w-20 bg-gray-100 rounded-md" />
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="h-5 w-40 bg-gray-100 rounded-md animate-pulse" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-12 w-full bg-gray-50 rounded-xl animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Today&apos;s Active Rentals
            </h1>
            <p className="text-sm text-gray-500">
              Only rentals that are CONFIRMED and active today are shown.
            </p>
          </div>
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="inline-flex items-center px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* 4. Summary cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center">
            <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <span className="text-blue-500 text-lg">🏍️</span>
            </div>
            <div className="ml-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Active Rentals Today
              </p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {summary.totalActive}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center">
            <div className="h-10 w-10 rounded-xl bg-green-50 flex items-center justify-center">
              <span className="text-green-500 text-lg">₹</span>
            </div>
            <div className="ml-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Revenue (Active Today)
              </p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                ₹
                {summary.totalRevenue.toLocaleString("en-IN", {
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center">
            <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center">
              <span className="text-red-500 text-lg">⏰</span>
            </div>
            <div className="ml-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Overdue Rentals
              </p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {summary.overdueCount}
              </p>
            </div>
          </div>
        </section>

        {/* 5. Filters */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1 flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Search by customer name
                </label>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              <div className="w-full sm:w-60">
                <label className="block text-xs font-medium text-gray-500 mb-1">
                  Filter by bike model
                </label>
                <select
                  value={bikeModelFilter}
                  onChange={(e) => setBikeModelFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="all">All models</option>
                  {bikeModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="overdue-only"
                type="checkbox"
                checked={showOverdueOnly}
                onChange={(e) => setShowOverdueOnly(e.target.checked)}
                className="h-4 w-4 text-red-600 border-gray-300 rounded"
              />
              <label
                htmlFor="overdue-only"
                className="text-xs sm:text-sm text-gray-700"
              >
                Show only overdue rentals
              </label>
            </div>
          </div>
        </section>

        {/* 7. Responsive layout: table on md+, cards on mobile */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-0 overflow-hidden">
          {/* Desktop / Tablet Table */}
          <div className="hidden md:block">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">
                Active Rentals List
              </h2>
              <p className="text-xs text-gray-500">
                Showing {filteredRentals.length} of {todaysActive.length} active
                rentals today
              </p>
            </div>

            {filteredRentals.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-gray-500">
                No rentals match the current filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">
                        Customer
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">
                        Bike
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">
                        Rental Info
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-500">
                        Amount
                      </th>
                      <th className="px-4 py-3 text-right font-semibold text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {filteredRentals.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50">
                        {/* Customer */}
                        <td className="px-4 py-3 whitespace-nowrap align-top">
                          <div className="font-medium text-gray-900">
                            {r.user
                              ? `${r.user.firstName || ""} ${
                                  r.user.lastName || ""
                                }`.trim() || "N/A"
                              : "N/A"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {r.user?.email || "-"}
                          </div>
                          <div className="text-xs text-gray-500">
                            📞 {r.user?.phone || "Not provided"}
                          </div>
                        </td>

                        {/* Bike */}
                        <td className="px-4 py-3 whitespace-nowrap align-top">
                          <div className="font-medium text-gray-900">
                            {r.bike?.name || "N/A"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {r.bike?.model || ""}
                          </div>
                          <div className="text-xs text-gray-500">
                            Reg: {r.bike?.registrationNo || "—"}
                          </div>
                        </td>

                        {/* Rental info */}
                        <td className="px-4 py-3 whitespace-nowrap align-top">
                          <div className="text-gray-900">
                            {formatDate(r.startDate)} → {formatDate(r.endDate)}
                          </div>
                          <div className="text-xs text-gray-500">
                            Pickup: {formatTime(r.startDate)} | Return:{" "}
                            {formatTime(r.endDate)}
                          </div>
                          <div className="text-xs text-gray-500">
                            Duration: {computeDurationDays(r)} days
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3 whitespace-nowrap align-top">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                              r
                            )}`}
                          >
                            {getStatusLabel(r)}
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="px-4 py-3 whitespace-nowrap align-top">
                          <div className="font-semibold text-gray-900">
                            ₹{Number(r.totalPrice || 0).toLocaleString("en-IN")}
                          </div>
                          <div className="text-xs text-gray-500">
                            {getAmountLabel(r)}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 whitespace-nowrap align-top text-right">
                          <div className="flex flex-col items-end gap-2">
                            <button
                              onClick={() => handleMarkReturned(r)}
                              disabled={updatingId === r.id}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              {updatingId === r.id
                                ? "Updating..."
                                : "Mark as Returned"}
                            </button>
                            <button
                              onClick={() => openExtendModal(r)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100"
                            >
                              Extend Rental
                            </button>
                            <button
                              onClick={() => openCustomerModal(r)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-50 text-gray-700 hover:bg-gray-100"
                            >
                              View Customer
                            </button>
                            <button
                              onClick={() => handleViewBikeDetails(r)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-50 text-orange-700 hover:bg-orange-100"
                            >
                              View Bike
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Mobile cards */}
          <div className="md:hidden p-4 space-y-4">
            {filteredRentals.length === 0 ? (
              <div className="text-center text-sm text-gray-500">
                No rentals match the current filters.
              </div>
            ) : (
              filteredRentals.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {r.user
                          ? `${r.user.firstName || ""} ${
                              r.user.lastName || ""
                            }`.trim() || "N/A"
                          : "N/A"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {r.user?.email || "-"}
                      </p>
                      <p className="text-xs text-gray-500">
                        📞 {r.user?.phone || "Not provided"}
                      </p>
                    </div>
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(
                        r
                      )}`}
                    >
                      {getStatusLabel(r)}
                    </span>
                  </div>

                  <div className="text-xs text-gray-600 space-y-1">
                    <p className="font-medium text-gray-900">
                      {r.bike?.name || "N/A"}{" "}
                      {r.bike?.model && `• ${r.bike.model}`}
                    </p>
                    <p>Reg: {r.bike?.registrationNo || "—"}</p>
                    <p>
                      {formatDate(r.startDate)} → {formatDate(r.endDate)} (
                      {computeDurationDays(r)} days)
                    </p>
                    <p>
                      Pickup: {formatTime(r.startDate)} | Return:{" "}
                      {formatTime(r.endDate)}
                    </p>
                    <p className="font-semibold text-gray-900">
                      ₹{Number(r.totalPrice || 0).toLocaleString("en-IN")}{" "}
                      <span className="text-xs font-normal text-gray-500">
                        ({getAmountLabel(r)})
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      onClick={() => handleMarkReturned(r)}
                      disabled={updatingId === r.id}
                      className="flex-1 min-w-[45%] px-3 py-1.5 rounded-lg text-xs font-medium bg-green-600 text-white text-center hover:bg-green-700 disabled:opacity-50"
                    >
                      {updatingId === r.id ? "Updating..." : "Returned"}
                    </button>
                    <button
                      onClick={() => openExtendModal(r)}
                      className="flex-1 min-w-[45%] px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 text-center hover:bg-blue-100"
                    >
                      Extend
                    </button>
                    <button
                      onClick={() => openCustomerModal(r)}
                      className="flex-1 min-w-[45%] px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-50 text-gray-700 text-center hover:bg-gray-100"
                    >
                      Customer
                    </button>
                    <button
                      onClick={() => handleViewBikeDetails(r)}
                      className="flex-1 min-w-[45%] px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-50 text-orange-700 text-center hover:bg-orange-100"
                    >
                      Bike
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Extend Rental Modal */}
      {isExtendModalOpen && extendBooking && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Extend Rental
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Booking ID:{" "}
              <span className="font-mono">
                {extendBooking.id.substring(0, 10)}...
              </span>
            </p>

            <form className="space-y-4" onSubmit={handleExtendSubmit}>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  New return date
                </label>
                <input
                  type="date"
                  value={extendEndDate}
                  onChange={(e) => setExtendEndDate(e.target.value)}
                  min={extendBooking.endDate.slice(0, 10)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                />
                <p className="mt-1 text-[11px] text-gray-500">
                  Must be on or after current end date.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsExtendModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Save (TODO API)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Profile Modal */}
      {isCustomerModalOpen && customerForModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Customer Profile
            </h3>
            <div className="space-y-2 text-sm text-gray-700">
              <p>
                <span className="font-medium">Name: </span>
                {`${customerForModal.firstName || ""} ${
                  customerForModal.lastName || ""
                }`.trim() || "N/A"}
              </p>
              <p>
                <span className="font-medium">Email: </span>
                {customerForModal.email || "N/A"}
              </p>
              <p>
                <span className="font-medium">Phone: </span>
                {customerForModal.phone || "N/A"}
              </p>
              {customerForModal.createdAt && (
                <p className="text-xs text-gray-500">
                  Member since:{" "}
                  {formatDate(customerForModal.createdAt as string)}
                </p>
              )}
            </div>

            <div className="flex justify-end mt-4">
              <button
                onClick={closeCustomerModal}
                className="px-4 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
