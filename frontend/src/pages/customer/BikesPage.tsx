import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useBikeStore } from '../../store/bikeStore';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const BikesPage: React.FC = () => {
  const { bikes, isLoading, fetchBikes, setFilters } = useBikeStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    fetchBikes();
  }, [fetchBikes]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({ search });
  };

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setFilters({ category: cat || undefined });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Browse Bikes</h1>

      {/* Filters */}
      <div className="mb-8 bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <form onSubmit={handleSearch} className="md:col-span-2">
            <div className="flex">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bikes..."
                className="input-field rounded-r-none"
              />
              <button type="submit" className="btn-primary rounded-l-none">
                Search
              </button>
            </div>
          </form>

          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="input-field"
          >
            <option value="">All Categories</option>
            <option value="Bike 200cc">Bike 200cc</option>
            <option value="Bike 150cc">Bike 150cc</option>
            <option value="Scooty">Scooty</option>
            <option value="Electric">Electric</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Bikes Grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : bikes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No bikes found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bikes.map((bike) => (
            <div key={bike.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-xl transition-all duration-300">
              <div className="relative overflow-hidden group">
                {bike.images && bike.images.length > 0 && bike.images[0] ? (
                  <img
                    src={bike.images[0]}
                    alt={bike.name}
                    className="w-full h-64 object-cover transform group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400">No image available</span>
                  </div>
                )}
                {bike.available && (
                  <span className="absolute top-4 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    AVAILABLE
                  </span>
                )}
              </div>
              <div className="p-6">
                <div className="text-center mb-3">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {bike.category}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-center mb-1 uppercase">{bike.name}</h3>
                <p className="text-gray-600 text-sm text-center mb-4">{bike.model} • {bike.engineCC}</p>

                <div className="border-t border-b border-gray-200 py-4 mb-4">
                  <div className="grid grid-cols-3 gap-2 text-center text-sm">
                    <div>
                      <p className="text-gray-500 text-xs uppercase">Hourly</p>
                      <p className="font-bold text-orange-600">₹{Number(bike.hourlyRent)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase">Daily</p>
                      <p className="font-bold text-gray-800">₹{Number(bike.dailyRent)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase">Weekly</p>
                      <p className="font-bold text-gray-800">₹{Number(bike.weeklyRent)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase">Monthly</p>
                      <p className="font-bold text-gray-800">₹{Number(bike.monthlyRent)}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Link
                    to={`/bikes/${bike.id}`}
                    className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 px-4 rounded uppercase text-sm text-center transition-colors duration-200"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/booking/${bike.id}`}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded uppercase text-sm text-center transition-colors duration-200"
                  >
                    Booking
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BikesPage;
