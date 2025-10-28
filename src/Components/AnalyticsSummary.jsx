import React, { useState, useEffect } from "react";
import apiClient from "../api/apiClient.js";

// --- Loading Spinner ---
const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-24">
    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent border-solid rounded-full animate-spin"></div>
  </div>
);

// --- Error Display ---
const ErrorDisplay = ({ error }) => (
  <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
    <p className="font-bold">Analytics Error</p>
    <p className="text-sm">{error.message || "Could not load analytics."}</p>
  </div>
);

// --- Stat Card ---
const StatCard = ({ title, value, subtitle }) => (
  <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200">
    <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-1">
      {title}
    </p>
    <p className="text-3xl font-semibold text-gray-900">{value}</p>
    {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
  </div>
);

function AnalyticsSummary() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    revenue: 0,
    profit: 0,
    itemsSold: 0,
    monthName: "N/A",
  });

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);

        // Call all 3 routes simultaneously
        const [revenueRes, profitRes, itemsSoldRes] = await Promise.all([
          apiClient.get("/api/analytics/monthly-revenue"),
          apiClient.get("/api/analytics/monthly-profit-loss"),
          apiClient.get("/api/analytics/monthly-items-sold"),
        ]);

        console.log("Revenue Data:", revenueRes.data);
        console.log("Profit Data:", profitRes.data);
        console.log("Items Sold Data:", itemsSoldRes.data);

        // Extract and handle fallback safely
        const revenueData = revenueRes.data;
        const profitData = profitRes.data[0];
        const itemsData = itemsSoldRes.data;

        const revenue =
          Array.isArray(revenueData) && revenueData.length > 0
            ? revenueData[0].totalRevenue
            : revenueData.totalRevenue || 0;

        const profit = profitData?.totalProfit || 0;
        console.log("Calculated Profit:", profit);
        const itemsSold =
          itemsData?.totalQuantitySold ||
          (Array.isArray(itemsData) && itemsData.length > 0
            ? itemsData[0].totalQuantitySold
            : 0);

        const month = profitData?.month || new Date().getMonth() + 1;
        const year = profitData?.year || new Date().getFullYear();
        const monthName = new Date(year, month - 1).toLocaleString("default", {
          month: "long",
        });

        setStats({ revenue, profit, itemsSold, monthName });
      } catch (err) {
        console.error("Analytics fetch failed:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, []);

  return (
    <div className="mt-8">
      <h3 className="text-2xl font-semibold text-gray-800 mb-6">
        {stats.monthName} Analytics Overview
      </h3>

      {loading && <LoadingSpinner />}
      {error && <ErrorDisplay error={error} />}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Monthly Revenue"
            value={`$${stats.revenue.toLocaleString()}`}
            subtitle={`Revenue for ${stats.monthName}`}
          />
          <StatCard
            title="Total Profit"
            value={`$${stats.profit.toLocaleString()}`}
            subtitle="Net profit this month"
          />
          <StatCard
            title="Items Sold"
            value={stats.itemsSold.toLocaleString()}
            subtitle="Total units sold this month"
          />
        </div>
      )}
    </div>
  );
}

export default AnalyticsSummary;
