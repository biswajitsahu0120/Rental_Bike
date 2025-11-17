export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">🚴 BikeRental</h3>
            <p className="text-gray-400">
              Your trusted bike rental service. Quality bikes for every adventure.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-gray-400">
              <li><a href="/" className="hover:text-white">Home</a></li>
              <li><a href="/bikes" className="hover:text-white">Browse Bikes</a></li>
              <li><a href="/account/bookings" className="hover:text-white">My Bookings</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <ul className="space-y-2 text-gray-400">
              <li>Email: info@bikerental.com</li>
              <li>Phone: +1 234 567 890</li>
              <li>Address: 123 Bike Street, City</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-400">
          <p>&copy; 2024 BikeRental. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

