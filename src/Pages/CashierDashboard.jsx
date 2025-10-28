import React from 'react';
// Use a root-relative path, which Vite understands
import useAuthStore from '/src/Store/AuthStore.js'; // Import the brain

function CashierDashboard() {
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="p-8 bg-white rounded-lg shadow-md text-center">
        <h1 className="text-3xl font-bold text-green-700">
          Cashier Dashboard
        </h1>
        <p className="mt-4 text-lg text-gray-800">
          Welcome, {user?.name || 'Cashier'}!
        </p>
        <p className="text-gray-600">
          (Role: {user?.role})
        </p>
        <button
          onClick={logout}
          className="w-full px-4 py-2 mt-8 text-lg font-medium text-white bg-red-600 rounded-md shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}

// THIS IS THE LINE THAT FIXES YOUR ERROR:
export default CashierDashboard;

