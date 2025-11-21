import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useBookingStore } from "../../store/bookingStore";
import { bookingApi } from "../../api/booking.api";

const STATUS_OPTIONS = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

type SortDirection = "asc" | "desc";

interface SortConfig {
  key: string;
  direction: SortDirection;
}

export default function BookingsManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { bookings, fetchAllBookings, isLoading } = useBookingStore();

  // Filters
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [searchText, setSearchText] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Sorting & pagination
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== "ADMIN") {
      navigate("/admin/login");
      return;
    }
    fetchAllBookings();
  }, [user]);

  const handleUpdateStatus = async (bookingId: string, newStatus: string) => {
    if (!confirm(`Are you sure you want to update this booking to ${newStatus}?`)) {
      return;
    }

    try {
      setUpdatingId(bookingId);
      await bookingApi.updateBookingStatus(bookingId, newStatus);
      alert("Booking status updated successfully!");
      fetchAllBookings();
    } catch (error) {
      console.error("Failed to update booking:", error);
      alert("Failed to update booking status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      setUpdatingId(bookingId);
      await bookingApi.adminCancelBooking(bookingId);
      alert("Booking cancelled successfully!");
      fetchAllBookings();
    } catch (error: any) {
      console.error("Failed to cancel booking:", error);
      const errorMessage = error.response?.data?.error || "Failed to cancel booking.";
      alert(errorMessage);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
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

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "PENDING").length,
    confirmed: bookings.filter((b) => b.status === "CONFIRMED").length,
    completed: bookings.filter((b) => b.status === "COMPLETED").length,
    cancelled: bookings.filter((b) => b.status === "CANCELLED").length,
  };

  const toggleStatusFilter = (statusKey: string) => {
    if (statusKey === "all") {
      setSelectedStatuses([]);
      setCurrentPage(1);
      return;
    }

    setSelectedStatuses((prev) => {
      if (prev.includes(statusKey)) {
        const next = prev.filter((s) => s !== statusKey);
        setCurrentPage(1);
        return next;
      } else {
        const next = [...prev, statusKey];
        setCurrentPage(1);
        return next;
      }
    });
  };

  const formatDateInput = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const applyPreset = (preset: "today" | "7days" | "month") => {
    const now = new Date();
    if (preset === "today") {
      const today = formatDateInput(now);
      setDateFrom(today);
      setDateTo(today);
    } else if (preset === "7days") {
      const from = new Date();
      from.setDate(now.getDate() - 6);
      setDateFrom(formatDateInput(from));
      setDateTo(formatDateInput(now));
    } else if (preset === "month") {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setDateFrom(formatDateInput(first));
      setDateTo(formatDateInput(last));
    }
    setCurrentPage(1);
  };

  const handleSort = (key: string) => {
    setSortConfig((prev) => {
      if (prev && prev.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  };

  const getSortIcon = (key: string) => {
    if (!sortConfig || sortConfig.key !== key) return "⇅";
    return sortConfig.direction === "asc" ? "↑" : "↓";
  };

  // FILTERED + SORTED BOOKINGS (before pagination)
  const filteredBookings = bookings
    .filter((b) =>
      selectedStatuses.length === 0 ? true : selectedStatuses.includes(b.status)
    )
    .filter((b) => {
      if (!searchText.trim()) return true;
      const text = searchText.toLowerCase();

      const name = `${b.user?.firstName || ""} ${b.user?.lastName || ""}`.toLowerCase();
      const email = b.user?.email?.toLowerCase() || "";
      const bikeName = b.bike?.name?.toLowerCase() || "";
      const bikeModel = b.bike?.model?.toLowerCase() || "";

      return (
        name.includes(text) ||
        email.includes(text) ||
        bikeName.includes(text) ||
        bikeModel.includes(text)
      );
    })
    .filter((b) => {
      if (!dateFrom && !dateTo) return true;

      const start = new Date(b.startDate);
      const from = dateFrom ? new Date(dateFrom) : null;
      const to = dateTo ? new Date(dateTo) : null;

      if (from && start < from) return false;
      if (to && start > to) return false;

      return true;
    });

  const sortedBookings = (() => {
    if (!sortConfig) return filteredBookings;
    const { key, direction } = sortConfig;

    const sorted = [...filteredBookings].sort((a, b) => {
      let valA: any;
      let valB: any;

      switch (key) {
        case "createdAt":
          valA = new Date(a.createdAt).getTime();
          valB = new Date(b.createdAt).getTime();
          break;
        case "startDate":
          valA = new Date(a.startDate).getTime();
          valB = new Date(b.startDate).getTime();
          break;
        case "endDate":
          valA = new Date(a.endDate).getTime();
          valB = new Date(b.endDate).getTime();
          break;
        case "totalPrice":
          valA = Number(a.totalPrice || 0);
          valB = Number(b.totalPrice || 0);
          break;
        case "status":
          valA = a.status;
          valB = b.status;
          break;
        case "customer":
          valA = `${a.user?.firstName || ""} ${a.user?.lastName || ""}`.toLowerCase();
          valB = `${b.user?.firstName || ""} ${b.user?.lastName || ""}`.toLowerCase();
          break;
        case "bike":
          valA = a.bike?.name?.toLowerCase() || "";
          valB = b.bike?.name?.toLowerCase() || "";
          break;
        default:
          valA = "";
          valB = "";
      }

      if (valA < valB) return direction === "asc" ? -1 : 1;
      if (valA > valB) return direction === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  })();

  // PAGINATION
  const totalFiltered = sortedBookings.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const currentPageSafe = Math.min(currentPage, totalPages);

  const paginatedBookings = sortedBookings.slice(
    (currentPageSafe - 1) * pageSize,
    currentPageSafe * pageSize
  );

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const handleExport = (type: "csv" | "excel") => {
    const rows: string[][] = [];

    // Header
    rows.push([
      "Booking ID",
      "Created At",
      "Customer Name",
      "Customer Email",
      "Bike Name",
      "Bike Model",
      "Start Date",
      "End Date",
      "Days",
      "Status",
      "Total Price",
      "Notes",
    ]);

    // Data
    sortedBookings.forEach((b) => {
      rows.push([
        b.id,
        formatDate(b.createdAt),
        `${b.user?.firstName || ""} ${b.user?.lastName || ""}`.trim(),
        b.user?.email || "",
        b.bike?.name || "",
        b.bike?.model || "",
        formatDate(b.startDate),
        formatDate(b.endDate),
        String(b.totalDays || ""),
        b.status,
        String(b.totalPrice || ""),
        b.notes || "",
      ]);
    });

    const escapeCell = (cell: string) =>
      `"${(cell || "").replace(/"/g, '""')}"`;

    const csvContent = rows.map((r) => r.map(escapeCell).join(",")).join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;

    if (type === "csv") {
      link.download = "bookings_export.csv";
    } else {
      // Excel-compatible CSV (Excel opens it fine)
      link.download = "bookings_export_excel.csv";
    }

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading && bookings.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Bookings Management
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                View and manage all customer bookings
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleExport("csv")}
                className="px-4 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50"
              >
                Export CSV
              </button>
              <button
                onClick={() => handleExport("excel")}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700"
              >
                Export Excel
              </button>
              <button
                onClick={() => navigate("/admin/dashboard")}
                className="px-4 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 bg-white hover:bg-slate-50"
              >
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Status Chips */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {/* All */}
          <button
            onClick={() => toggleStatusFilter("all")}
            className={`p-4 rounded-xl border text-left transition-all ${
              selectedStatuses.length === 0
                ? "bg-orange-50 border-orange-500 ring-2 ring-orange-500"
                : "bg-white border-slate-200 hover:border-orange-400"
            }`}
          >
            <div className="text-2xl font-bold text-slate-900">
              {stats.total}
            </div>
            <div className="text-xs uppercase tracking-wide text-slate-500">
              All Bookings
            </div>
          </button>

          {/* Individual statuses */}
          <button
            onClick={() => toggleStatusFilter("PENDING")}
            className={`p-4 rounded-xl border text-left transition-all ${
              selectedStatuses.includes("PENDING")
                ? "bg-yellow-50 border-yellow-500 ring-2 ring-yellow-400"
                : "bg-white border-slate-200 hover:border-yellow-400"
            }`}
          >
            <div className="text-2xl font-bold text-yellow-800">
              {stats.pending}
            </div>
            <div className="text-xs uppercase tracking-wide text-slate-500">
              Pending
            </div>
          </button>

          <button
            onClick={() => toggleStatusFilter("CONFIRMED")}
            className={`p-4 rounded-xl border text-left transition-all ${
              selectedStatuses.includes("CONFIRMED")
                ? "bg-green-50 border-green-500 ring-2 ring-green-400"
                : "bg-white border-slate-200 hover:border-green-400"
            }`}
          >
            <div className="text-2xl font-bold text-green-800">
              {stats.confirmed}
            </div>
            <div className="text-xs uppercase tracking-wide text-slate-500">
              Confirmed
            </div>
          </button>

          <button
            onClick={() => toggleStatusFilter("COMPLETED")}
            className={`p-4 rounded-xl border text-left transition-all ${
              selectedStatuses.includes("COMPLETED")
                ? "bg-blue-50 border-blue-500 ring-2 ring-blue-400"
                : "bg-white border-slate-200 hover:border-blue-400"
            }`}
          >
            <div className="text-2xl font-bold text-blue-800">
              {stats.completed}
            </div>
            <div className="text-xs uppercase tracking-wide text-slate-500">
              Completed
            </div>
          </button>

          <button
            onClick={() => toggleStatusFilter("CANCELLED")}
            className={`p-4 rounded-xl border text-left transition-all ${
              selectedStatuses.includes("CANCELLED")
                ? "bg-red-50 border-red-500 ring-2 ring-red-400"
                : "bg-white border-slate-200 hover:border-red-400"
            }`}
          >
            <div className="text-2xl font-bold text-red-800">
              {stats.cancelled}
            </div>
            <div className="text-xs uppercase tracking-wide text-slate-500">
              Cancelled
            </div>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white shadow-sm border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3 gap-4 flex-wrap">
            <h3 className="text-lg font-semibold text-slate-900">
              Filters
            </h3>

            {/* Presets */}
            <div className="flex gap-2 text-xs">
              <button
                onClick={() => applyPreset("today")}
                className="px-3 py-1 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                Today
              </button>
              <button
                onClick={() => applyPreset("7days")}
                className="px-3 py-1 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                Last 7 Days
              </button>
              <button
                onClick={() => applyPreset("month")}
                className="px-3 py-1 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                This Month
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <label className="text-sm text-slate-600 font-medium">
                Search (name, email, bike)
              </label>
              <input
                type="text"
                placeholder="Search by customer or bike..."
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setCurrentPage(1);
                }}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
              />
            </div>

            {/* Date From */}
            <div>
              <label className="text-sm text-slate-600 font-medium">
                From Date
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setCurrentPage(1);
                }}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
              />
            </div>

            {/* Date To */}
            <div>
              <label className="text-sm text-slate-600 font-medium">
                To Date
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setCurrentPage(1);
                }}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-orange-500 outline-none"
              />
            </div>
          </div>

          <div className="flex justify-between items-center mt-4 text-xs text-slate-500">
            <span>
              Showing <b>{paginatedBookings.length}</b> of{" "}
              <b>{totalFiltered}</b> filtered bookings
            </span>
            <button
              onClick={() => {
                setSearchText("");
                setDateFrom("");
                setDateTo("");
                setSelectedStatuses([]);
                setCurrentPage(1);
              }}
              className="px-3 py-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white shadow-sm rounded-2xl border border-slate-200 overflow-hidden">
          {paginatedBookings.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No bookings found for selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th
                      className="px-6 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort("createdAt")}
                    >
                      Booking ID <span className="text-xs">{getSortIcon("createdAt")}</span>
                    </th>
                    <th
                      className="px-6 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort("customer")}
                    >
                      Customer <span className="text-xs">{getSortIcon("customer")}</span>
                    </th>
                    <th
                      className="px-6 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort("bike")}
                    >
                      Bike <span className="text-xs">{getSortIcon("bike")}</span>
                    </th>
                    <th
                      className="px-6 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort("startDate")}
                    >
                      Duration <span className="text-xs">{getSortIcon("startDate")}</span>
                    </th>
                    <th
                      className="px-6 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort("totalPrice")}
                    >
                      Amount <span className="text-xs">{getSortIcon("totalPrice")}</span>
                    </th>
                    <th
                      className="px-6 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort("status")}
                    >
                      Status <span className="text-xs">{getSortIcon("status")}</span>
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-slate-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {paginatedBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap align-top">
                        <div className="text-xs font-mono text-slate-900">
                          {booking.id.substring(0, 8)}...
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {formatDate(booking.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap align-top">
                        {booking.user ? (
                          <div>
                            <div className="text-sm font-medium text-slate-900">
                              {booking.user.firstName} {booking.user.lastName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {booking.user.email}
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-500">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap align-top">
                        {booking.bike ? (
                          <div>
                            <div className="text-sm font-medium text-slate-900">
                              {booking.bike.name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {booking.bike.model}
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-500">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap align-top">
                        <div className="text-xs text-slate-900">
                          {formatDate(booking.startDate)}
                        </div>
                        <div className="text-xs text-slate-500">
                          to {formatDate(booking.endDate)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          ({booking.totalDays} days)
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap align-top">
                        <div className="text-sm font-semibold text-slate-900">
                          ₹{Number(booking.totalPrice || 0).toLocaleString("en-IN")}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap align-top">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                            booking.status
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs align-top">
                        <div className="flex flex-col space-y-1">
                          {booking.status === "PENDING" && (
                            <>
                              <button
                                onClick={() =>
                                  handleUpdateStatus(booking.id, "CONFIRMED")
                                }
                                disabled={updatingId === booking.id}
                                className="text-green-600 hover:text-green-800 font-medium disabled:opacity-50"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => handleCancelBooking(booking.id)}
                                disabled={updatingId === booking.id}
                                className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {booking.status === "CONFIRMED" && (
                            <button
                              onClick={() =>
                                handleUpdateStatus(booking.id, "COMPLETED")
                              }
                              disabled={updatingId === booking.id}
                              className="text-blue-600 hover:text-blue-800 font-medium disabled:opacity-50"
                            >
                              Complete
                            </button>
                          )}
                          {booking.notes && (
                            <button
                              onClick={() => alert(`Notes: ${booking.notes}`)}
                              className="text-slate-600 hover:text-slate-900 font-medium"
                            >
                              View Notes
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Summary */}
        {sortedBookings.length > 0 && (
          <div className="mt-4 bg-white shadow-sm border border-slate-200 rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Summary (Filtered)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-slate-600">Total Bookings</p>
                <p className="text-2xl font-bold text-slate-900">
                  {sortedBookings.length}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Days Booked</p>
                <p className="text-2xl font-bold text-slate-900">
                  {sortedBookings.reduce(
                    (sum, b) => sum + Number(b.totalDays || 0),
                    0
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Revenue</p>
                <p className="text-2xl font-bold text-slate-900">
                  ₹
                  {sortedBookings
                    .filter((b) => b.status !== "CANCELLED")
                    .reduce(
                      (sum, b) => sum + Number(b.totalPrice || 0),
                      0
                    )
                    .toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
            <div>
              Page{" "}
              <span className="font-semibold">{currentPageSafe}</span> of{" "}
              <span className="font-semibold">{totalPages}</span>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => handlePageChange(currentPageSafe - 1)}
                disabled={currentPageSafe === 1}
                className="px-3 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const page = idx + 1;
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 rounded-lg border text-sm ${
                      page === currentPageSafe
                        ? "border-orange-500 bg-orange-500 text-white"
                        : "border-slate-300 bg-white hover:bg-slate-100"
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                onClick={() => handlePageChange(currentPageSafe + 1)}
                disabled={currentPageSafe === totalPages}
                className="px-3 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
