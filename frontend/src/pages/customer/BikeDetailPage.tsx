import { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useBikeStore } from '../../store/bikeStore';
import { LoadingPage } from '../../components/common/LoadingSpinner';

const BikeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentBike, isLoading, fetchBikeById } = useBikeStore();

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
          <img
            src={currentBike.imageUrl}
            alt={currentBike.name}
            className="w-full h-96 object-cover rounded-lg shadow-lg"
          />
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
            <h2 className="text-xl font-semibold mb-4">Rental Pricing</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Daily Rate:</span>
                <span className="text-2xl font-bold text-primary-600">₹{Number(currentBike.dailyRent)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Weekly Rate:</span>
                <span className="text-2xl font-bold text-primary-600">₹{Number(currentBike.weeklyRent)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Monthly Rate:</span>
                <span className="text-2xl font-bold text-primary-600">₹{Number(currentBike.monthlyRent)}</span>
              </div>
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

