// filepath: /Users/biswajitsahu/Desktop/Rental_bike/frontend/src/pages/customer/HomePage.tsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useBikeStore } from '../../store/bikeStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const HomePage: React.FC = () => {
  const { bikes, isLoading, fetchBikes } = useBikeStore();

  useEffect(() => {
    // Load initial bikes list (featured)
    fetchBikes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const featured = bikes.slice(0, 6);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">Ride your next adventure</h1>
            <p className="mt-4 text-primary-100 text-lg">Affordable, reliable, and well-maintained motorbikes for daily commute and weekend trips.</p>
            <div className="mt-8 flex gap-4">
              <Link to="/bikes" className="btn-primary px-6 py-3 text-lg">Browse Bikes</Link>
              <a href="#featured" className="btn-secondary px-6 py-3 text-lg">See Featured</a>
            </div>
          </div>
          <div className="hidden md:block">
            <img
              src="https://images.unsplash.com/photo-1522648485144-849409408aee?w=1200&auto=format&fit=crop&q=60"
              alt="Motorbike"
              className="w-full h-80 object-cover rounded-xl shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Featured Bikes */}
      <section id="featured" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Featured Bikes</h2>
          <Link to="/bikes" className="text-primary-600 hover:text-primary-700 font-semibold">View all →</Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : featured.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No bikes available right now.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((bike) => (
              <div key={bike.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                {bike.images && bike.images.length > 0 && bike.images[0] ? (
                  <img src={bike.images[0]} alt={bike.name} className="w-full h-56 object-cover" />
                ) : (
                  <div className="w-full h-56 bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400 text-sm">No image</span>
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{bike.category}</span>
                    {bike.available && (
                      <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">AVAILABLE</span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold">{bike.name}</h3>
                  <p className="text-gray-600 text-sm">{bike.model} • {bike.engineCC}</p>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <p className="text-xs text-gray-500">Hourly</p>
                      <p className="font-bold text-orange-600">₹{Number(bike.hourlyRent)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Daily</p>
                      <p className="font-bold">₹{Number(bike.dailyRent)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Weekly</p>
                      <p className="font-bold">₹{Number(bike.weeklyRent)}</p>
                    </div>
                  </div>

                  <div className="mt-5 flex gap-3">
                    <Link to={`/bikes/${bike.id}`} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-2 rounded text-center">Details</Link>
                    <Link to={`/booking/${bike.id}`} className="flex-1 btn-primary text-center">Booking</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;

