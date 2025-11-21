import { useBookingStore } from "../../store/bookingStore";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function RevenuePage() {
  const navigate = useNavigate();
  const { bookings, fetchAllBookings, isLoading } = useBookingStore();

  useEffect(() => {
    fetchAllBookings();
  }, []);

  const paid = bookings.filter(b => b.status !== "CANCELLED");

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-2xl font-bold mb-6">Revenue Details</h1>

      <button
        onClick={() => navigate("/admin/dashboard")}
        className="mb-4 px-4 py-2 border rounded-lg hover:bg-gray-100"
      >
        ← Back to Dashboard
      </button>

      <div className="bg-white shadow rounded-lg p-6">
        {isLoading ? (
          <p>Loading...</p>
        ) : paid.length === 0 ? (
          <p className="text-gray-500">No revenue records.</p>
        ) : (
          <table className="min-w-full text-sm divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left">Customer</th>
                <th className="px-4 py-3 text-left">Bike</th>
                <th className="px-4 py-3 text-left">Amount</th>
                <th className="px-4 py-3 text-left">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paid.map(p => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    {p.user?.firstName} {p.user?.lastName}
                  </td>
                  <td className="px-4 py-3">{p.bike?.name}</td>
                  <td className="px-4 py-3 font-bold">₹{p.totalPrice}</td>
                  <td className="px-4 py-3">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
