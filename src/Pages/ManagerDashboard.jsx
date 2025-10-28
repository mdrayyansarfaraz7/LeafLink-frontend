import React, { useState, useEffect } from 'react';
import useAuthStore from '/src/Store/AuthStore.js';
import useFetch from '/src/Hooks/useFetch.js';
import AnalyticsSummary from '/src/Components/AnalyticsSummary.jsx';
import apiClient from '/src/api/apiClient.js';

// Re-usable loading/error components
const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-24">
    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent border-solid rounded-full animate-spin"></div>
  </div>
);

const ErrorDisplay = ({ error, context }) => (
  <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
    <p className="font-bold">Error: {context}</p>
    <p className="text-sm">{error.message || 'An error occurred.'}</p>
  </div>
);

function ManagerDashboard() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  // --- 1. Nursery Data Fetching ---
  const nurseryApiUrl = user ? `/api/nurseries/${user.nursery}` : null;
  const {
    data: nurseryData,
    loading: nurseryLoading,
    error: nurseryError,
    refetch: refetchNursery, // Get the refetch function
  } = useFetch(nurseryApiUrl);

  // --- 2. Invite Cashier Form State (UPDATED) ---
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFullName, setInviteFullName] = useState(''); // <-- NEW
  const [inviteState, setInviteState] = useState({
    loading: false,
    error: null,
    success: null,
  });

  // --- 3. Invite Cashier Submit Handler (UPDATED) ---
  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteState({ loading: true, error: null, success: null });

    try {
      // Use the apiClient to make an authenticated POST request
      const response = await apiClient.post('/api/auth/invite', {
        email: inviteEmail,
        fullName: inviteFullName, // <-- NEW
      });

      setInviteState({
        loading: false,
        error: null,
        success: response.data.msg || 'Invite sent successfully!',
      });
      setInviteEmail(''); // Clear the form on success
      setInviteFullName(''); // <-- NEW: Clear the name form

      // --- 4. THE PROOF ---
      // After a successful invite, re-fetch the nursery data.
      // This will update the "Total Cashiers" card.
      refetchNursery();
    } catch (err) {
      // Parse the error message
      let errorMessage = 'Failed to send invite. Please try again.';
      if (err.response && err.response.data) {
        if (err.response.data.error && typeof err.response.data.error === 'object') {
          errorMessage = err.response.data.error.message || 'A server error occurred.';
        } else if (typeof err.response.data.error === 'string') {
          errorMessage = err.response.data.error;
        } else if (typeof err.response.data.msg === 'string') {
          errorMessage = err.response.data.msg;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }

      setInviteState({
        loading: false,
        error: errorMessage, // This is now a guaranteed string
        success: null,
      });
    }
  };

  // --- 5. Main JSX ---
  if (nurseryLoading && !nurseryData) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-green-800">Manager Dashboard</h1>
          <button
            onClick={logout}
            className="px-6 py-2 font-semibold text-white bg-red-600 rounded-lg shadow-md hover:bg-red-700 transition-colors"
          >
            Log Out
          </button>
        </div>

        {/* Welcome Banner */}
        <div className="p-6 bg-white rounded-lg shadow-md mb-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            Welcome, {user?.fullName || 'Manager'}!
          </h2>
          <p className="text-gray-600">Role: {user?.role}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (Nursery Info & Invite Form) */}
          <div className="lg:col-span-1 flex flex-col gap-8">
            {/* Nursery Info Card */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-700 mb-4">
                Your Nursery Information
              </h3>
              {nurseryLoading && <LoadingSpinner />}
              {nurseryError && (
                <ErrorDisplay error={nurseryError} context="Nursery Data" />
              )}
              {nurseryData && (
                <div className="space-y-3 text-gray-800">
                  <h4 className="text-2xl font-bold text-green-700">
                    {nurseryData.name || 'Nursery data loaded'}
                  </h4>
                  <p>
                    <strong>ID:</strong> {nurseryData._id}
                  </p>
                  <p>
                    <strong>Total Cashiers:</strong>{' '}
                    <span className="font-bold text-lg">
                      {nurseryData.cashiers?.length}
                    </span>
                  </p>
                  <p>
                    <strong>Total Items:</strong>{' '}
                    <span className="font-bold text-lg">
                      {nurseryData.items?.length}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Invite Cashier Form (UPDATED) */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-700 mb-4">
                Invite a New Cashier
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                They will receive an email to activate their account.
              </p>
              <form onSubmit={handleInvite}>
                {/* --- NEW FULL NAME FIELD --- */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Cashier's Full Name
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    value={inviteFullName}
                    onChange={(e) => {
                      setInviteFullName(e.target.value);
                      setInviteState({
                        loading: false,
                        error: null,
                        success: null,
                      });
                    }}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="Jane Doe"
                    required
                  />
                </div>
                {/* --- END NEW FIELD --- */}

                <div className="mt-4">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Cashier's Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={inviteEmail}
                    onChange={(e) => {
                      setInviteEmail(e.target.value);
                      setInviteState({
                        loading: false,
                        error: null,
                        success: null,
                      });
                    }}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="cashier@example.com"
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={inviteState.loading}
                  className="mt-6 w-full px-4 py-2 text-lg font-medium text-white bg-green-600 rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400"
                >
                  {inviteState.loading ? 'Sending Invite...' : 'Send Invite'}
                </button>

                {/* Form Feedback Messages */}
                {inviteState.success && (
                  <p className="mt-2 text-sm text-green-600">
                    {inviteState.success}
                  </p>
                )}
                {inviteState.error && (
                  <p className="mt-2 text-sm text-red-600">
                    {inviteState.error}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Right Column (Analytics) */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <AnalyticsSummary />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerDashboard;

