import React from "react";
import useFetch from "/src/Hooks/useFetch.js";
import { format } from "date-fns";

const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-40">
    <div className="w-10 h-10 border-4 border-green-600 border-t-transparent border-solid rounded-full animate-spin"></div>
  </div>
);

const ErrorDisplay = ({ error }) => (
  <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
    <p className="font-bold mb-1">Error</p>
    <p className="text-sm">{error?.message || "Something went wrong."}</p>
  </div>
);

function StockLogHistory() {
  const { data, loading, error } = useFetch("/api/stock");

  return (
    <div className="w-full bg-white shadow-lg rounded-lg border border-gray-200 mt-10">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-gray-200 px-6 py-4 bg-green-50">
        <h2 className="text-2xl font-semibold text-green-800">
          Stock Ledger (Activity History)
        </h2>
        <p className="text-sm text-gray-600">
          {data ? `${data.length} Records` : "Loading..."}
        </p>
      </div>

      {/* Content */}
      <div className="p-0">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorDisplay error={error} />
        ) : Array.isArray(data) && data.length > 0 ? (
          <div className="overflow-x-auto max-h-[full] overflow-y-auto scrollbar-thin scrollbar-thumb-green-500 scrollbar-track-gray-100">
            <table className="min-w-full text-sm text-left">
              <thead className="sticky top-0 z-10 bg-green-100 border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3 font-semibold text-green-900">Date</th>
                  <th className="px-5 py-3 font-semibold text-green-900">Item</th>
                  <th className="px-5 py-3 font-semibold text-green-900">Action</th>
                  <th className="px-5 py-3 font-semibold text-center text-green-900">
                    Quantity
                  </th>
                  <th className="px-5 py-3 font-semibold text-center text-green-900">
                    Amount
                  </th>
                  <th className="px-5 py-3 font-semibold text-green-900">Note</th>
                </tr>
              </thead>

              <tbody>
                {data.map((log, i) => {
                  const actionColor =
                    log.action === "added"
                      ? "text-green-700 bg-green-50"
                      : log.action === "sold"
                      ? "text-blue-700 bg-blue-50"
                      : "text-red-700 bg-red-50";

                  return (
                    <tr
                      key={log._id || i}
                      className="hover:bg-gray-50 border-b border-gray-100 transition"
                    >
                      <td className="px-5 py-3 whitespace-nowrap text-gray-700">
                        {format(new Date(log.performedAt), "dd MMM yyyy, hh:mm a")}
                      </td>

                      <td className="px-5 py-3 text-gray-800">
                        <div className="font-medium">{log.item?.name || "Unknown"}</div>
                        {log.item?.itemCode && (
                          <div className="text-xs text-gray-500">
                            #{log.item.itemCode}
                          </div>
                        )}
                      </td>

                      <td
                        className={`px-5 py-3 font-medium rounded ${actionColor} text-center`}
                      >
                        {log.action.charAt(0).toUpperCase() + log.action.slice(1)}
                      </td>

                      <td className="px-5 py-3 text-center font-semibold text-gray-700">
                        {log.quantityChanged}
                      </td>

                      <td className="px-5 py-3 text-center text-gray-700">
                        $ {log.amount?.toLocaleString() || 0}
                      </td>

                      <td className="px-5 py-3 text-gray-600 italic max-w-[250px] truncate">
                        {log.note || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-10">
            No stock activity logs found.
          </p>
        )}
      </div>
    </div>
  );
}

export default StockLogHistory;
