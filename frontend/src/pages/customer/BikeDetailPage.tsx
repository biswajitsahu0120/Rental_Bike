// filepath: /Users/biswajitsahu/Desktop/Rental_bike/frontend/src/pages/customer/BikeDetailPage.tsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useBikeStore } from '../../store/bikeStore';
import { LoadingPage } from '../../components/common/LoadingSpinner';

const BikeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentBike, isLoading, fetchBikeById } = useBikeStore();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (id) {
      fetchBikeById(id);
    }
  }, [id, fetchBikeById]);

  if (isLoading) return <LoadingPage />;

  if (!currentBike) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white shadow-md rounded-xl p-8 text-center max-w-md w-full">
          <p className="text-lg font-semibold text-gray-800 mb-2">Bike not found</p>
          <p className="text-gray-500 mb-6">
            The bike you’re looking for may have been removed or is temporarily unavailable.
          </p>
          <button
            onClick={() => navigate('/bikes')}
            className="px-5 py-2 rounded-lg bg-orange-600 text-white font-semibold hover:bg-orange-700 transition"
          >
            Back to Bikes
          </button>
        </div>
      </div>
    );
  }

  const images = currentBike.images && currentBike.images.length > 0 ? currentBike.images : [];
  const hasImages = images.length > 0;

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const formatDate = (d: string | Date) =>
    new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/bikes')}
          className="mb-6 inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <span className="mr-2 text-lg">←</span>
          Back to Bikes
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* LEFT: Image Gallery */}
          <div className="space-y-4">
            <div className="relative bg-white rounded-2xl shadow-lg overflow-hidden">
              {hasImages ? (
                <>
                  <img
                    src={images[currentImageIndex]}
                    alt={`${currentBike.name} - ${currentImageIndex + 1}`}
                    className="w-full h-96 object-cover"
                  />

                  {/* Prev / Next */}
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={handlePrevImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 shadow-md rounded-full p-2 transition"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 19l-7-7 7-7"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={handleNextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 shadow-md rounded-full p-2 transition"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    </>
                  )}

                  {/* Counter */}
                  {images.length > 1 && (
                    <div className="absolute top-4 right-4 bg-black/60 text-white text-xs px-3 py-1 rounded-full">
                      {currentImageIndex + 1} / {images.length}
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full h-96 flex items-center justify-center bg-gray-100">
                  <span className="text-gray-400 text-sm">No image available</span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`relative rounded-xl overflow-hidden border transition ${
                      index === currentImageIndex
                        ? 'border-orange-500 shadow-md'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${currentBike.name} thumbnail ${index + 1}`}
                      className="w-full h-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Details */}
          <div className="space-y-6">
            {/* Title + Badges */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{currentBike.name}</h1>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${
                    currentBike.available
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {currentBike.available ? 'Available' : 'Not Available'}
                </span>
              </div>
              <p className="text-gray-600 text-sm">
                {currentBike.model} • {currentBike.engineCC} • {currentBike.category}
              </p>
            </div>

            {/* Pricing Card */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Rental Plans</h2>
                <span className="text-xs px-3 py-1 rounded-full bg-orange-50 text-orange-700 font-semibold">
                  Flexible pricing
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="rounded-xl border border-gray-100 p-3 bg-gray-50">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Hourly</p>
                  <p className="text-lg font-bold text-orange-600">
                    ₹{Number(currentBike.hourlyRent)}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">Per hour</p>
                </div>
                <div className="rounded-xl border border-gray-100 p-3 bg-gray-50">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Daily</p>
                  <p className="text-lg font-bold text-gray-900">
                    ₹{Number(currentBike.dailyRent)}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">Per day</p>
                </div>
                <div className="rounded-xl border border-gray-100 p-3 bg-gray-50">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Weekly</p>
                  <p className="text-lg font-bold text-gray-900">
                    ₹{Number(currentBike.weeklyRent)}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">7 days</p>
                </div>
                <div className="rounded-xl border border-gray-100 p-3 bg-gray-50">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Monthly</p>
                  <p className="text-lg font-bold text-gray-900">
                    ₹{Number(currentBike.monthlyRent)}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-1">30 days</p>
                </div>
              </div>

              <div className="mt-2 p-3 rounded-xl bg-orange-50 border border-orange-100 text-sm text-gray-700">
                <span className="font-semibold mr-1">💡 Tip:</span>
                For short rides, hourly is best. For trips longer than 3–4 days, weekly or monthly
                plans are more economical.
              </div>
            </div>

            {/* Specifications */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Bike Specifications</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Model</p>
                  <p className="font-medium text-gray-900">{currentBike.model}</p>
                </div>
                <div>
                  <p className="text-gray-500">Engine Capacity</p>
                  <p className="font-medium text-gray-900">{currentBike.engineCC}</p>
                </div>
                <div>
                  <p className="text-gray-500">Fuel Type</p>
                  <p className="font-medium text-gray-900">{currentBike.fuelType}</p>
                </div>
                <div>
                  <p className="text-gray-500">Condition</p>
                  <p className="font-medium text-gray-900">{currentBike.condition}</p>
                </div>
                <div>
                  <p className="text-gray-500">Registration Number</p>
                  <p className="font-medium text-gray-900">{currentBike.registrationNo}</p>
                </div>
                <div>
                  <p className="text-gray-500">Registration Date</p>
                  <p className="font-medium text-gray-900">
                    {formatDate(currentBike.registrationDate)}
                  </p>
                </div>
              </div>
            </div>

            {/* Extra Info / Policies */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3 text-sm text-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 mb-1">Rental Information</h3>
              <ul className="list-disc list-inside space-y-1">
                <li>Valid driving license is mandatory at the time of pickup.</li>
                <li>Security deposit may be applicable depending on rental plan.</li>
                <li>Helmet is provided for the primary rider (extra helmet on request).</li>
                <li>Fuel is not included; please return with similar fuel level.</li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {currentBike.available ? (
                <>
                  <Link
                    to={`/booking/${currentBike.id}`}
                    className="flex-1 inline-flex items-center justify-center px-4 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm shadow-sm transition"
                  >
                    Book This Bike
                  </Link>
                  <button
                    type="button"
                    className="flex-1 inline-flex items-center justify-center px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-800 text-sm font-medium hover:bg-gray-50 transition"
                    onClick={() => navigate('/bikes')}
                  >
                    Browse Other Bikes
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="flex-1 inline-flex items-center justify-center px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-800 text-sm font-medium hover:bg-gray-50 transition"
                    onClick={() => navigate('/bikes')}
                  >
                    View Available Bikes
                  </button>
                  <Link
                    to="/support"
                    className="flex-1 inline-flex items-center justify-center px-4 py-3 rounded-xl bg-gray-900 hover:bg-black text-white font-semibold text-sm shadow-sm transition"
                  >
                    Contact Support
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BikeDetailPage;
