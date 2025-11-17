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
            <span className="text-3xl font-bold text-primary-600">
              ₹{Number(currentBike.pricePerDay)}/day
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
              currentBike.status === 'AVAILABLE'
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {currentBike.status}
            </span>
          </div>
          <div className="space-y-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Brand:</span>
              <span>{currentBike.brand}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">Model:</span>
              <span>{currentBike.model}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">Year:</span>
              <span>{currentBike.year}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">Category:</span>
              <span className="bg-primary-100 text-primary-800 px-3 py-1 rounded">
                {currentBike.category}
              </span>
            </div>
          </div>
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-3">Description</h2>
            <p className="text-gray-700 leading-relaxed">{currentBike.description}</p>
          </div>
          {currentBike.features && Array.isArray(currentBike.features) && currentBike.features.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3">Features</h2>
              <ul className="list-disc list-inside space-y-1">
                {currentBike.features.map((feature: string, index: number) => (
                  <li key={index} className="text-gray-700">{feature}</li>
                ))}
              </ul>
            </div>
          )}
          {currentBike.status === 'AVAILABLE' && (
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
