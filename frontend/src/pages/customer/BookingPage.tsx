import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useBikeStore } from '../../store/bikeStore';
import { useBookingStore } from '../../store/bookingStore';
import { useAuthStore } from '../../store/authStore';
import { calculateBookingPrice, BookingMode } from '../../utils/bookingPrice';

export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { bikes, fetchBikeById } = useBikeStore();
  const { createBooking, isLoading } = useBookingStore();

  const [bike, setBike] = useState<any>(null);
  const [formData, setFormData] = useState({
    rentalType: 'auto', // auto, hourly, daily, weekly, monthly
    startDate: '',
    startTime: '09:00',
    endDate: '',
    endTime: '09:00',
    notes: '',
  });

  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});
  const [calculatedPrice, setCalculatedPrice] = useState<{
    days: number;
    hours?: number;
    total: number;
    rentType: string;
    duration: string;
  } | null>(null);

  useEffect(() => {
    if (id) {
      const foundBike = bikes.find(b => b.id === id);
      if (foundBike) {
        setBike(foundBike);
      } else {
        fetchBikeById(id).then(setBike);
      }
    }
  }, [id, bikes]);

  useEffect(() => {
    if (formData.startDate && formData.endDate && bike) {
      calculatePrice();
    }
  }, [formData.startDate, formData.startTime, formData.endDate, formData.endTime, formData.rentalType, bike]);

  const calculatePrice = () => {
    if (!bike) return;
    let mode: BookingMode = formData.rentalType as BookingMode;
    let startDate = formData.startDate;
    let endDate = formData.endDate;
    let startTime = formData.startTime;
    let endTime = formData.endTime;

    // Weekly/Monthly rules: auto-calculate end date
    if (mode === 'weekly' && startDate) {
      const start = new Date(startDate);
      const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
      endDate = end.toISOString().slice(0, 10);
      startTime = '09:00';
      endTime = '09:00';
    }
    if (mode === 'monthly' && startDate) {
      const start = new Date(startDate);
      const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
      endDate = end.toISOString().slice(0, 10);
      startTime = '09:00';
      endTime = '09:00';
    }

    const result = calculateBookingPrice({
      mode,
      startDate,
      startTime,
      endDate,
      endTime,
      hourlyPrice: Number(bike.hourlyRent),
      dailyPrice: Number(bike.dailyRent),
      weeklyPrice: Number(bike.weeklyRent),
      monthlyPrice: Number(bike.monthlyRent),
    });

    setCalculatedPrice({
      total: result.finalAmount,
      days: result.totalDays || 0,
      hours: result.totalHours || 0,
      rentType: mode.charAt(0).toUpperCase() + mode.slice(1),
      duration: mode === 'hourly' ? `${result.totalHours || 0} hour${(result.totalHours || 0) > 1 ? 's' : ''}`
        : mode === 'daily' ? `${result.totalDays || 0} day${(result.totalDays || 0) > 1 ? 's' : ''}`
        : mode === 'weekly' ? '7 days'
        : mode === 'monthly' ? '30 days'
        : '',
    });
  };

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.startDate) {
      errors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      errors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate) {
      const startDateTime = new Date(`${formData.startDate}T${formData.startTime}:00`);
      const endDateTime = new Date(`${formData.endDate}T${formData.endTime}:00`);
      const now = new Date();

      if (startDateTime < now) {
        errors.startDate = 'Start date/time cannot be in the past';
      }

      if (endDateTime <= startDateTime) {
        errors.endDate = 'End date/time must be after start date/time';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!user) {
      alert('Please login to create a booking');
      navigate('/login', { state: { from: `/booking/${id}` } });
      return;
    }

    // Check if access token exists
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      alert('Session expired. Please login again.');
      navigate('/login', { state: { from: `/booking/${id}` } });
      return;
    }

    try {
      const bookingData = {
        bikeId: id!,
        startDate: `${formData.startDate}T${formData.startTime}:00.000Z`,
        endDate: `${formData.endDate}T${formData.endTime}:00.000Z`,
        notes: formData.notes.trim() || undefined,
      };

      console.log('Creating booking with data:', bookingData);
      console.log('User:', user);
      console.log('Access Token:', localStorage.getItem('accessToken'));

      await createBooking(bookingData);
      alert('Booking created successfully!');
      navigate('/my-bookings');
    } catch (err: any) {
      console.error('Booking failed:', err);
      console.error('Error response:', err.response);

      let errorMessage = 'Failed to create booking. Please try again.';

      if (err.response?.data) {
        const errorData = err.response.data;

        // If there are validation details, show them
        if (errorData.details && Array.isArray(errorData.details)) {
          const validationErrors = errorData.details
            .map((d: any) => `${d.field}: ${d.message}`)
            .join('\n');
          errorMessage = `Validation failed:\n${validationErrors}`;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }

      alert(errorMessage);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (!bike) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-2xl leading-6 font-bold text-gray-900">
              Book Your Bike
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Complete the form below to reserve your bike
            </p>
          </div>

          <div className="border-t border-gray-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
              {/* Bike Details */}
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">Bike Details</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  {bike.imageUrl && (
                    <img
                      src={bike.imageUrl}
                      alt={bike.name}
                      className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                  )}
                  <h5 className="font-semibold text-lg">{bike.name}</h5>
                  <p className="text-gray-600">{bike.model}</p>

                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium">{bike.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Engine:</span>
                      <span className="font-medium">{bike.engineCC}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Fuel Type:</span>
                      <span className="font-medium">{bike.fuelType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Condition:</span>
                      <span className="font-medium">{bike.condition}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h6 className="font-medium mb-2">Rental Rates</h6>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Daily:</span>
                        <span className="font-medium">₹{bike.dailyRent}/day</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Weekly:</span>
                        <span className="font-medium">₹{bike.weeklyRent}/week</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Monthly:</span>
                        <span className="font-medium">₹{bike.monthlyRent}/month</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">Rental Period</h4>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Rental Type Selection */}
                  <div>
                    <label htmlFor="rentalType" className="block text-sm font-medium text-gray-700">
                      Rental Type
                    </label>
                    <select
                      id="rentalType"
                      name="rentalType"
                      value={formData.rentalType}
                      onChange={handleChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                    >
                      <option value="auto">Auto (Best Rate)</option>
                      <option value="hourly">Hourly - ₹{bike.hourlyRent}/hour</option>
                      <option value="daily">Daily - ₹{bike.dailyRent}/day</option>
                      <option value="weekly">Weekly - ₹{bike.weeklyRent}/week</option>
                      <option value="monthly">Monthly - ₹{bike.monthlyRent}/month</option>
                    </select>
                    <p className="mt-1 text-xs text-gray-500">
                      {formData.rentalType === 'auto'
                        ? 'System will automatically choose the best rate for your duration'
                        : 'Manual rate selection'}
                    </p>
                  </div>

                  {/* Start Date and Time */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                        Start Date
                      </label>
                      <input
                        type="date"
                        id="startDate"
                        name="startDate"
                        min={getTodayDate()}
                        value={formData.startDate}
                        onChange={handleChange}
                        className={`mt-1 block w-full px-3 py-2 border ${
                          validationErrors.startDate ? 'border-red-300' : 'border-gray-300'
                        } rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm`}
                      />
                    </div>
                    <div>
                      <label htmlFor="startTime" className="block text-sm font-medium text-gray-700">
                        Start Time
                      </label>
                      <input
                        type="time"
                        id="startTime"
                        name="startTime"
                        value={formData.startTime}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>
                  </div>
                  {validationErrors.startDate && (
                    <p className="mt-2 text-sm text-red-600">{validationErrors.startDate}</p>
                  )}

                  {/* End Date and Time */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                        End Date
                      </label>
                      <input
                        type="date"
                        id="endDate"
                        name="endDate"
                        min={formData.startDate || getTodayDate()}
                        value={formData.endDate}
                        onChange={handleChange}
                        className={`mt-1 block w-full px-3 py-2 border ${
                          validationErrors.endDate ? 'border-red-300' : 'border-gray-300'
                        } rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm`}
                      />
                    </div>
                    <div>
                      <label htmlFor="endTime" className="block text-sm font-medium text-gray-700">
                        End Time
                      </label>
                      <input
                        type="time"
                        id="endTime"
                        name="endTime"
                        value={formData.endTime}
                        onChange={handleChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                      />
                    </div>
                  </div>
                  {validationErrors.endDate && (
                    <p className="mt-2 text-sm text-red-600">{validationErrors.endDate}</p>
                  )}

                  <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                      Special Requirements (Optional)
                    </label>
                    <textarea
                      id="notes"
                      name="notes"
                      rows={3}
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Any special requests or requirements..."
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                    />
                  </div>

                  {/* Price Calculation */}
                  {calculatedPrice && (
                    <div className="bg-orange-50 rounded-lg p-4">
                      <h5 className="font-medium text-gray-900 mb-2">Booking Summary</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Rental Type:</span>
                          <span className="font-medium">{calculatedPrice.rentType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Duration:</span>
                          <span className="font-medium">{calculatedPrice.duration}</span>
                        </div>
                        {calculatedPrice.rentType === 'Hourly' && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Rate:</span>
                            <span className="font-medium">₹{bike.hourlyRent}/hour</span>
                          </div>
                        )}
                        {calculatedPrice.rentType === 'Daily' && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Rate:</span>
                            <span className="font-medium">₹{bike.dailyRent}/day</span>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 border-t border-orange-200">
                          <span className="font-medium text-gray-900">Total Amount:</span>
                          <span className="text-lg font-bold text-orange-600">
                            ₹{calculatedPrice.total.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={() => navigate(-1)}
                      className="flex-1 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading || !calculatedPrice}
                      className="flex-1 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? 'Confirming...' : 'Confirm Booking'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
