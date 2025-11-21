import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useBookingStore } from "../../store/bookingStore";

export default function BookingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { currentBooking, fetchBookingById, isLoading, error } =
    useBookingStore();

  useEffect(() => {
    if (!user) return navigate("/login");
    if (id) fetchBookingById(id);
  }, [id, user]);

  if (!user) return null;

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="animate-spin h-10 w-10 border-4 border-orange-600 border-t-transparent rounded-full"></div>
      </div>
    );

  if (error || !currentBooking)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-6 rounded-xl shadow-md border border-red-300">
          <p className="text-red-600 font-semibold mb-2">
            {error || "Booking not found"}
          </p>
          <button
            onClick={() => navigate("/account/bookings")}
            className="bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            Back
          </button>
        </div>
      </div>
    );

  const b = currentBooking;

  /** FIXED — Prisma returns Date objects */
  const start = new Date(String(b.startDate));
  const end = new Date(String(b.endDate));

  /** FIXED — backend sends correct price as “totalPrice” */
  const finalAmount = Number(b.totalPrice || 0);

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Back */}
        <button
          className="text-orange-600 font-semibold"
          onClick={() => navigate("/account/bookings")}
        >
          ← Back to My Bookings
        </button>

        {/* Card */}
        <div className="bg-white p-5 rounded-xl shadow-lg">
          {/* Top section */}
          <div className="flex flex-col md:flex-row gap-6">
            {/* Bike Image */}
            <div className="flex-1">
              <div className="bg-gray-200 w-full h-56 rounded-lg overflow-hidden">
                {b.bike?.images?.length > 0 ? (
                  <img
                    src={b.bike.images[0]}
                    className="w-full h-full object-cover"
                    alt={b.bike.name}
                  />
                ) : (
                  <div className="w-full h-full bg-gray-300" />
                )}
              </div>
            </div>

            {/* Bike Info */}
            <div className="flex-1 space-y-3">
              <h1 className="text-3xl font-bold">{b.bike?.name}</h1>
              <p className="text-gray-600">{b.bike?.model}</p>

              <span
                className={`px-3 py-1 text-sm rounded-full font-semibold ${
                  b.status === "PENDING"
                    ? "bg-yellow-100 text-yellow-700"
                    : b.status === "CANCELLED"
                    ? "bg-red-100 text-red-700"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {b.status}
              </span>

              <p className="text-gray-500 text-sm">
                Booking ID: <b>{b.id}</b>
              </p>
            </div>
          </div>

          {/* Details Section */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Rental Period */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Rental Period</h2>

              <div className="flex justify-between">
                <span>Start:</span>
                <b>{start.toLocaleString("en-IN")}</b>
              </div>

              <div className="flex justify-between">
                <span>End:</span>
                <b>{end.toLocaleString("en-IN")}</b>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Payment Summary</h2>

              <div className="flex justify-between">
                <span>Rental Cost:</span>
                <b>₹{finalAmount}</b>
              </div>

              <div className="flex justify-between">
                <span>Tax:</span>
                <b>₹0</b>
              </div>

              <div className="border-t pt-2 flex justify-between text-lg font-bold">
                <span>Total Amount:</span>
                <span className="text-orange-600">₹{finalAmount}</span>
              </div>
            </div>
          </div>

          {/* Back Button */}
          <div className="mt-6 flex justify-center">
            <button
              onClick={() => navigate("/account/bookings")}
              className="px-6 py-3 border rounded-lg font-semibold hover:bg-gray-50"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
