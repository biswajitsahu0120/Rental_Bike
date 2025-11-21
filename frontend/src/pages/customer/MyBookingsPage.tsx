import React, { useEffect } from "react";
import { useBookingStore } from "../../store/bookingStore";
import { useAuthStore } from "../../store/authStore";
import { useNavigate } from "react-router-dom";

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { bookings, isLoading, error, fetchMyBookings, cancelBooking } =
    useBookingStore();

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchMyBookings();
  }, [user]);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const statusClass = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-100 text-green-700";
      case "CANCELLED":
        return "bg-red-100 text-red-700";
      case "COMPLETED":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="h-12 w-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* PAGE TITLE */}
        <div>
          <h1 className="text-4xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-600 mt-1">
            View, track and manage all your bike rentals.
          </p>
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-100 border-l-4 border-red-600 p-4 rounded-lg text-red-700 shadow">
            {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {bookings.length === 0 && (
          <div className="bg-white shadow-md rounded-2xl p-12 text-center">
            <img
              src="https://cdn-icons-png.flaticon.com/512/4076/4076508.png"
              className="w-32 mx-auto mb-6 opacity-80"
            />
            <p className="text-lg text-gray-600 mb-6">
              You haven’t booked any bikes yet.
            </p>
            <button
              onClick={() => navigate("/bikes")}
              className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-semibold"
            >
              Browse Bikes
            </button>
          </div>
        )}

        {/* BOOKINGS LIST */}
        <div className="space-y-4">
          {bookings.map((b) => {
            const image =
              b.bike?.images?.[0] ||
              "https://via.placeholder.com/200x200?text=Bike";

            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition p-5 border border-gray-100 flex flex-col md:flex-row justify-between gap-6"
              >
                {/* LEFT SIDE */}
                <div className="flex gap-5">
                  <img
                    src={image}
                    className="h-28 w-28 object-cover rounded-xl border"
                    alt="bike"
                  />

                  <div className="space-y-2">
                    <h2 className="text-xl font-semibold text-gray-900">
                      {b.bike?.name}
                    </h2>
                    <p className="text-gray-600 text-sm">{b.bike?.model}</p>

                    <div className="text-sm text-gray-700 space-y-1">
                      <p>
                        <b className="text-gray-800">From:</b>{" "}
                        {formatDate(b.startDate)}
                      </p>
                      <p>
                        <b className="text-gray-800">To:</b>{" "}
                        {formatDate(b.endDate)}
                      </p>
                    </div>

                    <span
                      className={`inline-block px-3 py-1 text-xs rounded-full font-semibold ${statusClass(
                        b.status
                      )}`}
                    >
                      {b.status}
                    </span>
                  </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="flex flex-col justify-between items-end gap-3">
                  <p className="text-2xl font-bold text-orange-600">
                    ₹{Number(b.totalPrice || 0).toLocaleString("en-IN")}
                  </p>

                  <div className="flex gap-2">
                    {/* DETAILS BUTTON */}
                    <button
                      onClick={() => navigate(`/account/bookings/${b.id}`)}
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Details
                    </button>

                    {/* CANCEL BUTTON */}
                    {(b.status === "PENDING" || b.status === "CONFIRMED") && (
                      <button
                        onClick={() => {
                          if (window.confirm("Cancel this booking?")) {
                            cancelBooking(b.id);
                          }
                        }}
                        className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
