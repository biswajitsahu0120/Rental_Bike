// filepath: /Users/biswajitsahu/Desktop/Rental_bike/frontend/src/pages/customer/BikesPage.tsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useBikeStore } from "../../store/bikeStore";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";

export default function BikesPage() {
  const { bikes, isLoading, fetchBikes, setFilters } = useBikeStore();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* PAGE TITLE */}
      <div className="max-w-7xl mx-auto mb-10">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
          Find Your Perfect Ride
        </h1>
        <p className="text-gray-600 mt-2">
          Choose from a wide range of bikes, scooties, and EVs.
        </p>
      </div>

      {/* FILTERS PANEL */}
      <div className="max-w-7xl mx-auto mb-10">
        <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="md:col-span-2">
              <div className="flex">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search bikes by name, model or engine..."
                  className="flex-1 border border-gray-300 rounded-l-xl px-4 py-3 text-gray-700 focus:ring-2 focus:ring-orange-500 outline-none"
                />
                <button
                  type="submit"
                  className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-r-xl font-semibold transition"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Category Filter */}
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="border border-gray-300 rounded-xl px-4 py-3 text-gray-700 focus:ring-2 focus:ring-orange-500 outline-none"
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
      </div>

      {/* BIKES GRID */}
      <div className="max-w-7xl mx-auto">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner />
          </div>
        ) : bikes.length === 0 ? (
          <div className="text-center py-20 text-gray-500 text-lg">
            No bikes found. Try adjusting your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {bikes.map((bike) => (
              <div
                key={bike.id}
                className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative group">
                  {/* Image */}
                  {bike.images?.[0] ? (
                    <img
                      src={bike.images[0]}
                      alt={bike.name}
                      className="w-full h-64 object-cover transform group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
                      <span className="text-gray-400">No image available</span>
                    </div>
                  )}

                  {bike.available && (
                    <span className="absolute top-4 left-4 bg-green-600 text-white text-xs px-3 py-1 rounded-full shadow-md">
                      AVAILABLE
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="text-center mb-2">
                    <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                      {bike.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-800 text-center">
                    {bike.name}
                  </h3>
                  <p className="text-center text-gray-500 text-sm mb-5">
                    {bike.model} • {bike.engineCC}
                  </p>

                  {/* Pricing */}
                  <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Hourly</p>
                        <p className="font-semibold text-orange-600">
                          ₹{bike.hourlyRent}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Daily</p>
                        <p className="font-semibold">₹{bike.dailyRent}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Weekly</p>
                        <p className="font-semibold">₹{bike.weeklyRent}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase">Monthly</p>
                        <p className="font-semibold">₹{bike.monthlyRent}</p>
                      </div>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-4">
                    <Link
                      to={`/bikes/${bike.id}`}
                      className="flex-1 bg-gray-900 hover:bg-gray-700 text-white py-3 rounded-xl text-center font-semibold transition"
                    >
                      Details
                    </Link>

                    <Link
                      to={`/booking/${bike.id}`}
                      className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl text-center font-semibold transition"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
