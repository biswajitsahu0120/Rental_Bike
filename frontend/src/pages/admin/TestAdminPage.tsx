export default function TestAdminPage() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-gray-900">Admin Test Page</h1>
        <p className="mt-4 text-gray-600">If you see this, routing works!</p>
        <a href="/admin/login" className="mt-4 inline-block text-orange-600 hover:text-orange-700">
          Go to Admin Login
        </a>
      </div>
    </div>
  );
}

