import React, { useState } from "react";
import useAuthStore from "/src/Store/AuthStore.js";
import useFetch from "/src/Hooks/useFetch.js";
import AnalyticsSummary from "/src/Components/AnalyticsSummary.jsx";
import apiClient from "/src/api/apiClient.js";

import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import StockLogHistory from "../Components/StockLogHistory";

// ==============================
// Reusable Components
// ==============================

const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-24">
    <div className="w-8 h-8 border-4 border-green-600 border-t-transparent border-solid rounded-full animate-spin"></div>
  </div>
);

const ErrorDisplay = ({ error, context }) => (
  <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
    <p className="font-bold">Error: {context}</p>
    <p className="text-sm">{error?.message || "An error occurred."}</p>
  </div>
);

// ==============================
// Main Component
// ==============================

function ManagerDashboard() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  // Nursery Data
  const nurseryApiUrl = user ? `/api/nurseries/${user.nursery}` : null;
  const {
    data: nurseryData,
    loading: nurseryLoading,
    error: nurseryError,
    refetch: refetchNursery,
  } = useFetch(nurseryApiUrl);

  // Invite Form State
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteFullName, setInviteFullName] = useState("");
  const [inviteState, setInviteState] = useState({
    loading: false,
    error: null,
    success: null,
  });

  // Fetch Analytics Charts Data
  const {
    data: topSellingItemsRaw,
    loading: topSellingLoading,
    error: topSellingError,
  } = useFetch("/api/analytics/top-selling-items");

  const {
    data: stockLevelsRaw,
    loading: stockLoading,
    error: stockError,
  } = useFetch("/api/analytics/current-stock-levels");

  // Ensure Safe Arrays
  const topSellingItems = Array.isArray(topSellingItemsRaw)
    ? topSellingItemsRaw
    : [];
  const stockLevels = Array.isArray(stockLevelsRaw) ? stockLevelsRaw : [];

  // ==============================
  // Handle Cashier Invite
  // ==============================
  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteState({ loading: true, error: null, success: null });

    try {
      const response = await apiClient.post("/api/auth/invite", {
        email: inviteEmail,
        fullName: inviteFullName,
      });

      setInviteState({
        loading: false,
        error: null,
        success: response.data.msg || "Invite sent successfully!",
      });
      setInviteEmail("");
      setInviteFullName("");
      refetchNursery();
    } catch (err) {
      let errorMessage = "Failed to send invite. Please try again.";
      if (err.response?.data) {
        if (typeof err.response.data.error === "string") {
          errorMessage = err.response.data.error;
        } else if (err.response.data.msg) {
          errorMessage = err.response.data.msg;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      setInviteState({ loading: false, error: errorMessage, success: null });
    }
  };

  // ==============================
  // Render
  // ==============================
  if (nurseryLoading && !nurseryData) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-green-800">
            Manager Dashboard
          </h1>
          <button
            onClick={logout}
            className="px-6 py-2 font-semibold text-white bg-emerald-600 rounded-lg shadow-md hover:bg-red-700 transition-colors"
          >
            Log Out
          </button>
        </div>

        {/* Welcome Banner */}
        <div className="p-6 bg-white rounded-lg shadow-md mb-8">
          <h2 className="text-2xl font-semibold text-gray-900">
            Welcome, {user?.fullName || "Manager"}!
          </h2>
          <p className="text-gray-600">Role: {user?.role}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-1 flex flex-col gap-8">
            {/* Nursery Info */}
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
                    {nurseryData.name || "Nursery data loaded"}
                  </h4>
                  <p>
                    <strong>ID:</strong> {nurseryData._id}
                  </p>
                  <p>
                    <strong>Total Cashiers:</strong>{" "}
                    <span className="font-bold text-lg">
                      {nurseryData.cashiers?.length || 0}
                    </span>
                  </p>
                  <p>
                    <strong>Total Items:</strong>{" "}
                    <span className="font-bold text-lg">
                      {nurseryData.items?.length || 0}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Invite Cashier Form */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-700 mb-4">
                Invite a New Cashier
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                They will receive an email to activate their account.
              </p>
              <form onSubmit={handleInvite}>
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
                      setInviteState({ loading: false, error: null, success: null });
                    }}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="Jane Doe"
                    required
                  />
                </div>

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
                      setInviteState({ loading: false, error: null, success: null });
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
                  {inviteState.loading ? "Sending Invite..." : "Send Invite"}
                </button>

                {inviteState.success && (
                  <p className="mt-2 text-sm text-green-600">{inviteState.success}</p>
                )}
                {inviteState.error && (
                  <p className="mt-2 text-sm text-red-600">{inviteState.error}</p>
                )}
              </form>
            </div>
          </div>

          {/* Right Column (Analytics) */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <AnalyticsSummary />
            </div>

            {/* Charts Section */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Top Selling Items */}
              <div className="bg-white rounded-xl shadow-lg border-t-4 border-green-600 p-6">
                <h3 className="text-2xl font-semibold text-green-800 mb-4">
                  Top Selling Items
                </h3>
                {topSellingLoading ? (
                  <LoadingSpinner />
                ) : topSellingError ? (
                  <ErrorDisplay error={topSellingError} context="Top Selling Items" />
                ) : Array.isArray(topSellingItems) && topSellingItems.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={topSellingItems}
                        dataKey="totalQuantitySold"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#16a34a"
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                      />
                      <Tooltip
                        formatter={(value, name, entry) => [
                          `${value} sold`,
                          entry.payload.name,
                        ]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 text-center py-10">
                    No sales data available.
                  </p>
                )}
              </div>

              {/* Current Stock Levels */}
              <div className="bg-white rounded-xl shadow-lg border-t-4 border-green-600 p-6">
                <h3 className="text-2xl font-semibold text-green-800 mb-4">
                  Current Stock Levels
                </h3>
                {stockLoading ? (
                  <LoadingSpinner />
                ) : stockError ? (
                  <ErrorDisplay error={stockError} context="Stock Levels" />
                ) : Array.isArray(stockLevels) && stockLevels.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={stockLevels}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fill: "#065f46", fontSize: 12 }} />
                      <YAxis tick={{ fill: "#065f46", fontSize: 12 }} />
                      <Tooltip />
                      <Bar
                        dataKey="currentStock"
                        fill="#16a34a"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-gray-500 text-center py-10">
                    No stock data available.
                  </p>
                )}
              </div>
            </div>
          </div>
          <div>
            
          </div>
          
        </div>
      </div>
      <StockLogHistory/>
    </div>
  );
}

export default ManagerDashboard;
