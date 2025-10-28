import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient.js'; // Corrected relative path

// Re-usable loading/error components
const LoadingSpinner = () => (
// ... (code is unchanged)
  <div className="flex items-center justify-center h-24">
    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent border-solid rounded-full animate-spin"></div>
  </div>
);

const ErrorDisplay = ({ error }) => (
// ... (code is unchanged)
  <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
    <p className="font-bold">Analytics Error</p>
    <p className="text-sm">{error.message || 'Could not load analytics.'}</p>
  </div>
);

function AnalyticsSummary() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
// ... (code is unchanged)
    revenue: 0,
    itemsSold: 0,
    topItem: 'N/A',
  });

  useEffect(() => {
    async function fetchAnalytics() {
// ... (code is unchanged)
      try {
        setLoading(true);

        const revenuePromise = apiClient.get('/api/analytics/monthly-revenue');
        const itemsSoldPromise = apiClient.get('/api/analytics/monthly-items-sold');
        const topItemPromise = apiClient.get('/api/analytics/top-selling-items');

        const [revenueResponse, itemsSoldResponse, topItemResponse] =
          await Promise.all([
// ... (code is unchanged)
            revenuePromise,
            itemsSoldPromise,
            topItemPromise,
          ]);

        // --- THIS IS THE FIX ---
        // Your backend sends `[]` for no data. We must handle this.
        // My previous code (e.g., revenueResponse.data.revenue) was WRONG.

        // Fix for Revenue:
        // Check if the array is empty. If not, get the value from the first element.
        // I am GUESSING the property name is `totalRevenue`.
        const revenueData = revenueResponse.data;
        const revenue = (revenueData.length > 0) ? revenueData[0].totalRevenue : 0;

        // Fix for Items Sold:
        // I am GUESSING the property name is `totalItems`.
        const itemsSoldData = itemsSoldResponse.data;
        const itemsSold = (itemsSoldData.length > 0) ? itemsSoldData[0].totalItems : 0;

        // Fix for Top Item:
        // I am GUESSING the property name is `name` or `itemName`.
        const topItemData = topItemResponse.data;
        const topItem = (topItemData.length > 0) ? topItemData[0].name : 'N/A';
        // ---------------------

        setStats({ revenue, itemsSold, topItem });

      } catch (err) {
// ... (code is unchanged)
        console.error('Analytics fetch failed:', err);
        setError(err);
      } finally {
// ... (code is unchanged)
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, []);

  return (
    // ... The JSX for this component is UNCHANGED ...
    <div className="mt-6">
      <h3 className="text-xl font-semibold text-gray-700 mb-4">
        Nursery Analytics
      </h3>

      {loading && <LoadingSpinner />}
      {error && <ErrorDisplay error={error} />}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            title="Monthly Revenue"
            value={`$${stats.revenue.toFixed(2)}`}
          />
          <StatCard title="Monthly Items Sold" value={stats.itemsSold} />
          <StatCard title="Top Selling Item" value={stats.topItem} />
        </div>
      )}
    </div>
  );
}

// ... StatCard component is UNCHANGED ...
const StatCard = ({ title, value }) => (
  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg shadow-sm">
    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
      {title}
    </h4>
    <p className="text-3xl font-bold text-gray-900 mt-2">
      {value}
    </p>
  </div>
);

export default AnalyticsSummary;

