import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Import the "brain" using a relative path
import useAuthStore from '../Store/AuthStore.js';

function Login() {
  // --- 1. Form State ---
  // Local state to manage what the user is typing.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // --- 2. Navigation ---
  // Hook to programmatically change pages.
  const navigate = useNavigate();

  // --- 3. Global State (from the "brain") ---
  // We "select" only the pieces of the store we need.
  const login = useAuthStore((state) => state.login);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const user = useAuthStore((state) => state.user);

  // --- 4. Redirect Logic ---
  // This effect runs whenever 'isAuthenticated', 'user', or 'navigate' changes.
  useEffect(() => {
    if (isAuthenticated()) {
      // User is logged in. Now, check their role for the B2B redirect.
      if (user?.role === 'manager') {
        navigate('/manager', { replace: true });
      } else if (user?.role === 'cashier') {
        navigate('/cashier', { replace: true });
      } else {
        // Fallback, just in case (e.g., if role is missing)
        navigate('/', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  // --- 5. Submit Handler ---
  // This is what runs when the user clicks the "Login" button.
  const handleSubmit = async (e) => {
    e.preventDefault(); // Stop the page from reloading
    
    // Tell the "brain" to perform the login logic.
    // This component doesn't know or care *how* it happens.
    await login(email, password);
  };

  // --- 6. The Component UI ---
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h2 className="text-3xl font-bold text-center text-gray-900">
          LeafLink Login
        </h2>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label 
              htmlFor="email" 
              className="block text-sm font-medium text-gray-700"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="you@company.com"
            />
          </div>

          <div>
            <label 
              htmlFor="password" 
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="••••••••"
            />
          </div>

          {/* --- Error Display --- */}
          {error && (
            <div className="p-3 text-sm text-red-800 bg-red-100 border border-red-300 rounded-md">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-4 py-2 text-lg font-medium text-white bg-green-600 rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
            >
              {isLoading ? 'Logging in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;

