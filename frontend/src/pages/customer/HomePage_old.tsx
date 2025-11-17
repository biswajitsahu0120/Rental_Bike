import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { bikeApi } from '../../api/bike.api';
import type { Bike } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const HomePage: React.FC = () => {
  const [featuredBikes, setFeaturedBikes] = useState<Bike[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedBikes = async () => {
      try {
        const response = await bikeApi.getAll({ available: true });
        if (response.success && response.data) {
          setFeaturedBikes(response.data.slice(0, 6)); // Get first 6 bikes
        }
      } catch (error) {
        console.error('Error fetching bikes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeaturedBikes();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Find Your Perfect Ride
          </h1>
          <p className="text-xl md:text-2xl mb-8">
            Rent quality bikes for your next adventure
          </p>
          <Link to="/bikes" className="inline-block bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors">
            Browse All Bikes
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-5xl mb-4">🚴</div>
              <h3 className="text-xl font-semibold mb-2">Wide Selection</h3>
              <p className="text-gray-600">Choose from mountain, road, hybrid, and electric bikes</p>
            </div>
            <div className="text-center">
              <div className="text-5xl mb-4">💰</div>
              <h3 className="text-xl font-semibold mb-2">Best Prices</h3>
              <p className="text-gray-600">Competitive daily rates with no hidden fees</p>
            </div>
            <div className="text-center">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-xl font-semibold mb-2">Easy Booking</h3>
              <p className="text-gray-600">Simple online booking process in minutes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Bikes Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Featured Bikes</h2>

          {isLoading ? (
            <div className="flex justify-center">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredBikes.map((bike) => (
                <div key={bike.id} className="card">
                  <img
                    src={bike.imageUrl}
                    alt={bike.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-semibold">{bike.name}</h3>
                    </div>
                    <p className="text-gray-600 mb-2">{bike.model} - {bike.engineCC}</p>
                    <div className="mb-3">
                      <span className="inline-block bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded mr-2">
                        {bike.category}
                      </span>
                      {bike.available && (
                        <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                          Available
                        </span>
                      )}
                    </div>
                    <div className="mb-4 space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Daily:</span>
                        <span className="text-primary-600 font-bold">₹{Number(bike.dailyRent)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Weekly:</span>
                        <span className="text-primary-600 font-bold">₹{Number(bike.weeklyRent)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Monthly:</span>
                        <span className="text-primary-600 font-bold">₹{Number(bike.monthlyRent)}</span>
                      </div>
                    </div>
                    <Link
                      to={`/bikes/${bike.id}`}
                      className="block btn-primary text-center"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link to="/bikes" className="btn-primary">
              View All Bikes
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Adventure?</h2>
          <p className="text-xl mb-8">Book your bike today and explore the outdoors!</p>
          <Link to="/register" className="inline-block bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors">
            Sign Up Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

