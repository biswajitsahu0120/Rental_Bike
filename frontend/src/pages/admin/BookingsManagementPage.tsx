import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useBookingStore } from '../../store/bookingStore';
import { bookingApi } from '../../api/booking.api';

export default function BookingsManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { bookings, fetchAllBookings, isLoading } = useBookingStore();
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/admin/login');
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
      alert('Booking status updated successfully!');
      fetchAllBookings();
    } catch (error) {
      console.error('Failed to update booking:', error);
      alert('Failed to update booking status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      setUpdatingId(bookingId);
      await bookingApi.adminCancelBooking(bookingId);
      alert('Booking cancelled successfully!');
      fetchAllBookings();
    } catch (error: any) {
      console.error('Failed to cancel booking:', error);
      const errorMessage = error.response?.data?.error || 'Failed to cancel booking.';
      alert(errorMessage);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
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

  const filteredBookings = filterStatus === 'all'
    ? bookings
    : bookings.filter(b => b.status === filterStatus);

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'PENDING').length,
    confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
    completed: bookings.filter(b => b.status === 'COMPLETED').length,
    cancelled: bookings.filter(b => b.status === 'CANCELLED').length,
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
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Bookings Management</h1>
              <p className="mt-1 text-sm text-gray-600">
                View and manage all customer bookings
              </p>
            </div>
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <button
            onClick={() => setFilterStatus('all')}
            className={`p-4 rounded-lg ${filterStatus === 'all' ? 'bg-orange-100 ring-2 ring-orange-600' : 'bg-white'} shadow hover:shadow-md transition-shadow`}
          >
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">All Bookings</div>
          </button>

          <button
            onClick={() => setFilterStatus('PENDING')}
            className={`p-4 rounded-lg ${filterStatus === 'PENDING' ? 'bg-yellow-100 ring-2 ring-yellow-600' : 'bg-white'} shadow hover:shadow-md transition-shadow`}
          >
            <div className="text-2xl font-bold text-yellow-800">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </button>

          <button
            onClick={() => setFilterStatus('CONFIRMED')}
            className={`p-4 rounded-lg ${filterStatus === 'CONFIRMED' ? 'bg-green-100 ring-2 ring-green-600' : 'bg-white'} shadow hover:shadow-md transition-shadow`}
          >
            <div className="text-2xl font-bold text-green-800">{stats.confirmed}</div>
            <div className="text-sm text-gray-600">Confirmed</div>
          </button>

          <button
            onClick={() => setFilterStatus('COMPLETED')}
            className={`p-4 rounded-lg ${filterStatus === 'COMPLETED' ? 'bg-blue-100 ring-2 ring-blue-600' : 'bg-white'} shadow hover:shadow-md transition-shadow`}
          >
            <div className="text-2xl font-bold text-blue-800">{stats.completed}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </button>

          <button
            onClick={() => setFilterStatus('CANCELLED')}
            className={`p-4 rounded-lg ${filterStatus === 'CANCELLED' ? 'bg-red-100 ring-2 ring-red-600' : 'bg-white'} shadow hover:shadow-md transition-shadow`}
          >
            <div className="text-2xl font-bold text-red-800">{stats.cancelled}</div>
            <div className="text-sm text-gray-600">Cancelled</div>
          </button>
        </div>

        {/* Bookings Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {filteredBookings.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No {filterStatus !== 'all' ? filterStatus.toLowerCase() : ''} bookings found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Booking ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bike
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duration
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-mono text-gray-900">
                          {booking.id.substring(0, 8)}...
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatDate(booking.createdAt)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {booking.user ? (
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {booking.user.firstName} {booking.user.lastName}
                            </div>
                            <div className="text-sm text-gray-500">{booking.user.email}</div>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {booking.bike ? (
                          <div>
                            <div className="text-sm font-medium text-gray-900">{booking.bike.name}</div>
                            <div className="text-sm text-gray-500">{booking.bike.model}</div>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDate(booking.startDate)}
                        </div>
                        <div className="text-sm text-gray-500">
                          to {formatDate(booking.endDate)}
                        </div>
                        <div className="text-xs text-gray-500">
                          ({booking.totalDays} days)
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          ₹{booking.totalPrice.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex flex-col space-y-1">
                          {booking.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, 'CONFIRMED')}
                                disabled={updatingId === booking.id}
                                className="text-green-600 hover:text-green-900 font-medium disabled:opacity-50"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => handleCancelBooking(booking.id)}
                                disabled={updatingId === booking.id}
                                className="text-red-600 hover:text-red-900 font-medium disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {booking.status === 'CONFIRMED' && (
                            <button
                              onClick={() => handleUpdateStatus(booking.id, 'COMPLETED')}
                              disabled={updatingId === booking.id}
                              className="text-blue-600 hover:text-blue-900 font-medium disabled:opacity-50"
                            >
                              Complete
                            </button>
                          )}
                          {booking.notes && (
                            <button
                              onClick={() => alert(`Notes: ${booking.notes}`)}
                              className="text-gray-600 hover:text-gray-900 font-medium"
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
        {filteredBookings.length > 0 && (
          <div className="mt-6 bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-900">{filteredBookings.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Days Booked</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredBookings.reduce((sum, b) => sum + b.totalDays, 0)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{filteredBookings
                    .filter(b => b.status !== 'CANCELLED')
                    .reduce((sum, b) => sum + b.totalPrice, 0)
                    .toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

