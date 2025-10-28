import React, { useState } from 'react'; // <-- FIX: Correct import syntax
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; // We use public axios, NOT apiClient

function ActivateCashier() {
  const [invitationCode, setInvitationCode] = useState(''); // Use useState directly
  const [password, setPassword] = useState(''); // Use useState directly
  const [confirmPassword, setConfirmPassword] = useState(''); // Use useState directly
  const [loading, setLoading] = useState(false); // Use useState directly
  const [error, setError] = useState(null); // Use useState directly
  const [success, setSuccess] = useState(null); // Use useState directly

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // 1. Simple Validation
    if (!invitationCode.trim()) {
      setError('Please enter the invitation code from your email.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      // 2. Make the API Call
      // The backend route is `/api/auth/activate`
      // It expects the code and password in the body
      const response = await axios.post('/api/auth/activate', {
        code: invitationCode, // Send 'code'
        password: password,
      });

      setLoading(false);
      setSuccess(response.data.msg || 'Account activated successfully!');

      // 3. Redirect to login
      setTimeout(() => {
        navigate('/login');
      }, 3000); // Wait 3 seconds so they can read the success message

    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.error || 'Failed to activate account. Check the code.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h2 className="text-3xl font-bold text-center text-green-700">
          Activate Your Account
        </h2>
        <p className="text-center text-gray-600">
          Enter the code from your invitation email and set a password.
        </p>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* --- INVITATION CODE FIELD --- */}
          <div>
            <label
              htmlFor="invitationCode"
              className="block text-sm font-medium text-gray-700"
            >
              Invitation Code
            </label>
            <input
              id="invitationCode"
              name="invitationCode"
              type="text"
              required
              value={invitationCode}
              onChange={(e) => setInvitationCode(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="Enter code from email"
            />
          </div>
          {/* --- END CODE FIELD --- */}

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              New Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700"
            >
              Confirm New Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="••••••••"
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
            >
              {loading ? 'Activating...' : 'Activate Account'}
            </button>
          </div>

          {/* Feedback Messages */}
          {error && (
            <div className="p-3 text-center bg-red-100 border border-red-400 text-red-700 rounded-md">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 text-center bg-green-100 border border-green-400 text-green-700 rounded-md">
              {success} Redirecting to login...
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default ActivateCashier;

