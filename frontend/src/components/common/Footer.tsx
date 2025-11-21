import { Link } from "react-router-dom";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-12">

        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            <h3 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
              🚴 BikeRental
            </h3>
            <p className="text-gray-600 mt-3 leading-relaxed">
              Premium bikes for every ride.
              Rent quickly, ride smoothly, and explore your city.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Links
            </h4>
            <ul className="space-y-3 text-gray-600">
              <li>
                <Link to="/" className="hover:text-orange-600 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/bikes" className="hover:text-orange-600 transition">
                  Browse Bikes
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="hover:text-orange-600 transition">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-orange-600 transition">
                  Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Support
            </h4>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-center gap-2">
                <span className="text-xl">📞</span> +91 98765 43210
              </li>
              <li className="flex items-center gap-2">
                <span className="text-xl">💬</span> WhatsApp Support
              </li>
              <li className="flex items-center gap-2">
                <span className="text-xl">📧</span> support@bikerental.com
              </li>
            </ul>
          </div>

          {/* Address */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">
              Our Location
            </h4>

            <p className="text-gray-600 leading-relaxed">
              123 Bike Avenue,
              Downtown City, 560001
              India
            </p>

            {/* Social Icons */}
            <div className="flex gap-4 mt-4">
              <a className="text-gray-500 hover:text-orange-600 text-2xl transition">🌐</a>
              <a className="text-gray-500 hover:text-orange-600 text-2xl transition">📸</a>
              <a className="text-gray-500 hover:text-orange-600 text-2xl transition">▶️</a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-gray-200 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} BikeRental. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
