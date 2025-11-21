// filepath: /Users/biswajitsahu/Desktop/Rental_bike/frontend/src/pages/customer/HomePage.tsx
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useBikeStore } from "../../store/bikeStore";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";

export default function HomePage() {
  const { bikes, isLoading, fetchBikes } = useBikeStore();

  useEffect(() => {
    fetchBikes();
  }, []);

  const featured = bikes.slice(0, 6);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-200">

      {/* ================= HERO SECTION ================ */}
      <section className="relative overflow-hidden">
        {/* Background Layer */}
        <div className="absolute inset-0 bg-gradient-to-r from-orange-600 via-orange-500 to-orange-700 opacity-90 z-0"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 py-28">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

            {/* LEFT SIDE */}
            <div className="text-white drop-shadow-md">
              <h1 className="text-5xl md:text-6xl font-extrabold leading-tight">
                Find Your Ride.
                <br />
                Enjoy The Journey.
              </h1>

              <p className="mt-6 text-lg opacity-90">
                Premium bikes, easy booking, trusted service —
                choose from top models and start riding.
              </p>

              <div className="mt-10 flex gap-4">
                <Link
                  to="/bikes"
                  className="bg-white text-orange-700 font-semibold px-8 py-3 rounded-xl shadow-md hover:bg-gray-100 transition-all text-lg"
                >
                  Browse Bikes
                </Link>

                <a
                  href="#featured"
                  className="bg-white/20 backdrop-blur-md border border-white/30 text-white px-8 py-3 rounded-xl text-lg hover:bg-white/30 transition-all"
                >
                  See Featured
                </a>
              </div>
            </div>

            {/* RIGHT SIDE — HERO IMAGE */}
            <div className="hidden md:flex justify-center relative">
              <img
                src="https://images.unsplash.com/photo-1522648485144-849409408aee?w=1200&auto=format&fit=crop&q=60"
                alt="Bike"
                className="pointer-events-none rounded-3xl shadow-2xl w-full max-w-md transform hover:scale-105 transition-all duration-700"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURED BIKES ================== */}
      <section id="featured" className="max-w-7xl mx-auto px-6 lg:px-10 py-20">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-4xl font-extrabold text-gray-900">Featured Bikes</h2>
          <Link
            to="/bikes"
            className="text-orange-600 font-semibold hover:text-orange-700"
          >
            View All →
          </Link>
        </div>

        {/* Loading & Empty */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner />
          </div>
        ) : featured.length === 0 ? (
          <div className="text-center py-16 text-gray-500 text-lg">
            No bikes available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
            {featured.map((bike) => (
              <div
                key={bike.id}
                className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden hover:-translate-y-1 hover:shadow-2xl transition-all duration-300"
              >
                {/* IMAGE */}
                {bike.images?.[0] ? (
                  <img
                    src={bike.images[0]}
                    alt={bike.name}
                    className="w-full h-56 object-cover"
                  />
                ) : (
                  <div className="w-full h-56 bg-gray-200 flex items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}

                {/* CONTENT */}
                <div className="p-6">
                  {/* Top Row */}
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {bike.category}
                    </span>
                    {bike.available && (
                      <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">
                        AVAILABLE
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-xl font-bold text-gray-900">{bike.name}</h3>
                  <p className="text-gray-500 text-sm">
                    {bike.model} • {bike.engineCC}
                  </p>

                  {/* PRICING */}
                  <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                    <div className="bg-gray-100 rounded-xl p-2">
                      <p className="text-xs text-gray-500">Hourly</p>
                      <p className="font-bold text-orange-600">₹{bike.hourlyRent}</p>
                    </div>
                    <div className="bg-gray-100 rounded-xl p-2">
                      <p className="text-xs text-gray-500">Daily</p>
                      <p className="font-bold">₹{bike.dailyRent}</p>
                    </div>
                    <div className="bg-gray-100 rounded-xl p-2">
                      <p className="text-xs text-gray-500">Weekly</p>
                      <p className="font-bold">₹{bike.weeklyRent}</p>
                    </div>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="mt-6 flex gap-4">
                    <Link
                      to={`/bikes/${bike.id}`}
                      className="flex-1 bg-gray-900 text-white py-2 rounded-lg text-center font-semibold hover:bg-gray-700 transition"
                    >
                      Details
                    </Link>

                    <Link
                      to={`/booking/${bike.id}`}
                      className="flex-1 bg-orange-600 text-white py-2 rounded-lg text-center font-semibold hover:bg-orange-700 transition"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
