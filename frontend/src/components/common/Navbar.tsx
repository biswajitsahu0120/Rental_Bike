import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useState, useEffect, useRef } from "react";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white/85 backdrop-blur-md shadow-md border-b border-gray-100 z-[9999]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* LEFT — Logo + Nav links */}
          <div className="flex items-center space-x-10">

            {/* Logo */}
            <Link
              to="/"
              className="text-2xl font-bold text-orange-600 hover:opacity-80 transition"
            >
              🚴 BikeRental
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden sm:flex items-center space-x-8 text-gray-800 font-medium">
              <Link to="/" className="hover:text-orange-600 transition">
                Home
              </Link>

              <Link to="/bikes" className="hover:text-orange-600 transition">
                Bikes
              </Link>

              {user && (
                <Link
                  to="/account/bookings"
                  className="hover:text-orange-600 transition"
                >
                  My Bookings
                </Link>
              )}
            </div>
          </div>

          {/* RIGHT — User Menu */}
          <div className="hidden sm:flex items-center" ref={dropdownRef}>
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 text-gray-900 font-medium hover:text-orange-600 transition"
                >
                  <span>{user.firstName} {user.lastName}</span>
                  <svg
                    className={`w-5 h-5 transition-transform ${
                      isUserMenuOpen ? "rotate-180" : ""
                    }`}
                    fill="black"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-3 w-52 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-[9999] animate-fadeIn">
                    <Link
                      to="/account"
                      className="block px-5 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      Dashboard
                    </Link>

                    <Link
                      to="/account/profile"
                      className="block px-5 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      Profile
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-5 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-800 font-medium hover:bg-gray-100 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="sm:hidden p-2 rounded-md hover:bg-gray-100 transition"
          >
            <svg
              className="h-7 w-7 text-gray-700"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              {isMobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {isMobileMenuOpen && (
        <div className="sm:hidden bg-white shadow-lg border-t border-gray-200 animate-slideDown">
          <Link
            to="/"
            className="block px-4 py-3 text-gray-800 hover:bg-gray-100"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Home
          </Link>

          <Link
            to="/bikes"
            className="block px-4 py-3 text-gray-800 hover:bg-gray-100"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Bikes
          </Link>

          {user && (
            <Link
              to="/account/bookings"
              className="block px-4 py-3 text-gray-800 hover:bg-gray-100"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              My Bookings
            </Link>
          )}

          {!user ? (
            <>
              <Link
                to="/login"
                className="block px-4 py-3 text-gray-800 hover:bg-gray-100"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="block px-4 py-3 text-gray-800 hover:bg-gray-100"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Sign Up
              </Link>
            </>
          ) : (
            <button
              onClick={() => {
                handleLogout();
                setIsMobileMenuOpen(false);
              }}
              className="block w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100"
            >
              Logout
            </button>
          )}
        </div>
      )}
    </nav>
  );
};
