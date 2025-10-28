import React from 'react';
import { Link } from 'react-router-dom';

function RegisterNursery() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-lg p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h2 className="text-3xl font-bold text-center text-gray-900">
          Register Your Nursery
        </h2>
        
        {/* A simple placeholder form */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nursery Name</label>
            <input type="text" className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm" placeholder="e.g., GreenLeaf Gardens"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Your Email</label>
            <input type="email" className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm" placeholder="you@company.com"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"/>
          </div>
          <button
            type="submit"
            className="w-full px-4 py-2 text-lg font-medium text-white bg-green-600 rounded-md shadow-sm hover:bg-green-700 focus:outline-none"
          >
            Register (Coming Soon)
          </button>
        </div>

        <p className="text-sm text-center text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-green-600 hover:text-green-500">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterNursery;
