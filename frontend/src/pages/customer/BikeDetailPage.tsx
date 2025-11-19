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
  if (!currentBike) return <div className="text-center py-12">Bike not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate('/bikes')}
        className="mb-6 text-primary-600 hover:text-primary-700 flex items-center"
      >
        ← Back to Bikes
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          {/* Image Carousel */}
          <div className="relative bg-gray-100 rounded-lg overflow-hidden shadow-lg">
            {currentBike.images && currentBike.images.length > 0 ? (
              <>
                <img
                  src={currentBike.images[currentImageIndex]}
                  alt={`${currentBike.name} - ${currentImageIndex + 1}`}
                  className="w-full h-96 object-cover"
                />

                {/* Previous/Next Buttons */}
                {currentBike.images.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentImageIndex((prev) =>
                        prev === 0 ? currentBike.images.length - 1 : prev - 1
                      )}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setCurrentImageIndex((prev) =>
                        prev === currentBike.images.length - 1 ? 0 : prev + 1
                      )}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </>
                )}

                {/* Image Indicators */}
                {currentBike.images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    {currentBike.images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-3 h-3 rounded-full transition ${
                          index === currentImageIndex
                            ? 'bg-orange-600 scale-110'
                            : 'bg-white/50 hover:bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Image Counter */}
                {currentBike.images.length > 1 && (
                  <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                    {currentImageIndex + 1} / {currentBike.images.length}
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-96 flex items-center justify-center bg-gray-200">
                <span className="text-gray-500">No image available</span>
              </div>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {currentBike.images && currentBike.images.length > 1 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {currentBike.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`relative rounded-lg overflow-hidden transition ${
                    index === currentImageIndex
                      ? 'ring-2 ring-orange-600'
                      : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={image}
                    alt={`${currentBike.name} thumbnail ${index + 1}`}
                    className="w-full h-24 object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-bold mb-4">{currentBike.name}</h1>
          <div className="flex items-center gap-4 mb-6">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
              currentBike.available
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {currentBike.available ? 'Available' : 'Rented'}
            </span>
            <span className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm font-semibold">
              {currentBike.category}
            </span>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Rental Rates</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-600">Hourly</span>
                <span className="text-xl font-bold text-orange-600">
                  ₹{Number(currentBike.hourlyRent)}/hour
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-600">Daily</span>
                <span className="text-xl font-bold text-orange-600">
                  ₹{Number(currentBike.dailyRent)}/day
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-600">Weekly</span>
                <span className="text-xl font-bold text-orange-600">
                  ₹{Number(currentBike.weeklyRent)}/week
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Monthly</span>
                <span className="text-xl font-bold text-orange-600">
                  ₹{Number(currentBike.monthlyRent)}/month
                </span>
              </div>
            </div>
            <div className="mt-6 p-4 bg-orange-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">💡 Tip:</span> Rent for less than 24 hours?
                You'll be charged hourly at ₹{Number(currentBike.hourlyRent)}/hour!
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-3">Specifications</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="font-semibold text-gray-700">Model:</span>
                <p className="text-gray-900">{currentBike.model}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Engine:</span>
                <p className="text-gray-900">{currentBike.engineCC}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Fuel Type:</span>
                <p className="text-gray-900">{currentBike.fuelType}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Condition:</span>
                <p className="text-gray-900">{currentBike.condition}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Registration:</span>
                <p className="text-gray-900">{currentBike.registrationNo}</p>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Reg. Date:</span>
                <p className="text-gray-900">{new Date(currentBike.registrationDate).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {currentBike.available && (
            <Link
              to={`/booking/${currentBike.id}`}
              className="block btn-primary text-center text-lg py-3"
            >
              Book This Bike
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default BikeDetailPage;

