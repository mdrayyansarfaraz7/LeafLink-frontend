import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="p-10 text-center bg-white rounded-lg shadow-xl">
        <h1 className="text-5xl font-bold text-green-700">
          Welcome to LeafLink
        </h1>
        <p className="mt-4 text-xl text-gray-600">
          Your B2B solution for nursery management.
        </p>
        <div className="mt-8 space-x-4">
          <Link
            to="/login"
            className="px-6 py-3 text-lg font-medium text-white bg-green-600 rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            Login
          </Link>
          <Link
            to="/register-nursery"
            className="px-6 py-3 text-lg font-medium text-green-700 bg-white border border-green-600 rounded-md shadow-sm hover:bg-green-50"
          >
            Register Your Nursery
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
