import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '/src/Store/AuthStore.js'; // <-- FIX: Root-relative path
import useFetch from '/src/Hooks/useFetch.js'; // <-- FIX: Root-relative path
import apiClient from '/src/api/apiClient.js'; // <-- FIX: Root-relative path

// Re-use loading/error components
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

// Define standard categories to use in the form
const CATEGORIES = ['Plant', 'Seed', 'Tool', 'Fertilizer', 'Container', 'Other'];

function InventoryPage() {
  const user = useAuthStore((state) => state.user);

  // --- 1. Fetching Logic ---
  // The correct URL is /api/items/nursery/:nurseryId
  const itemsApiUrl = user ? `/api/items/nursery/${user.nursery}` : null;

  const {
    data: inventoryData,
    loading: itemsLoading,
    error: itemsError,
    refetch: refetchItems, // IMPORTANT: We need this to refresh the list!
  } = useFetch(itemsApiUrl);

  const items = inventoryData?.items || [];

  // --- 2. New Item Form State (UPDATED: Added itemCode) ---
  const [newItem, setNewItem] = useState({
    name: '',
    itemCode: '', // <-- NEW STATE FIELD
    category: CATEGORIES[0],
    quantity: '',
    price: '',
    costPrice: '',
    photo: null, // New state for file
  });
  const [formState, setFormState] = useState({
    loading: false,
    error: null,
    success: null,
  });

  // Handler for file input change
  const handleFileChange = (e) => {
    // Only take the first file selected
    setNewItem({ ...newItem, photo: e.target.files[0] });
    // Reset state for new attempt
    setFormState({ loading: false, error: null, success: null });
  };


  // --- 3. Add Item Handler (CRITICAL FIX: Adding Nursery ID) ---
  // --- 3. Add Item Handler (CRITICAL FIX + Debugging Consoles) ---
const handleAddItem = async (e) => {
  e.preventDefault();
  setFormState({ loading: true, error: null, success: null });

  console.log("🔹 [DEBUG] handleAddItem triggered");

  // Ensure user is available for nursery ID
  const currentUser = useAuthStore.getState().user;
  const currentUserId = currentUser?.nursery;

  console.log("🔹 [DEBUG] Current user object:", currentUser);
  console.log("🔹 [DEBUG] Extracted nursery ID:", currentUserId);

  if (!currentUserId) {
    console.error("❌ [DEBUG] Nursery ID missing from user state!");
    setFormState({
      loading: false,
      error: "User session invalid or missing nursery ID. Please re-login.",
      success: null,
    });
    return;
  }

  // --- Client-side validation ---
  if (!newItem.photo) {
    console.warn("⚠️ [DEBUG] Photo missing in newItem:", newItem);
    setFormState({ loading: false, error: "Photo is required for upload.", success: null });
    return;
  }

  if (isNaN(newItem.quantity) || parseInt(newItem.quantity) < 0) {
    console.warn("⚠️ [DEBUG] Invalid quantity:", newItem.quantity);
    setFormState({ loading: false, error: "Quantity must be a valid non-negative number.", success: null });
    return;
  }

  if (isNaN(newItem.price) || parseFloat(newItem.price) < 0) {
    console.warn("⚠️ [DEBUG] Invalid price:", newItem.price);
    setFormState({ loading: false, error: "Price must be a valid non-negative number.", success: null });
    return;
  }

  if (isNaN(newItem.costPrice) || parseFloat(newItem.costPrice) < 0) {
    console.warn("⚠️ [DEBUG] Invalid cost price:", newItem.costPrice);
    setFormState({ loading: false, error: "Cost Price must be a valid non-negative number.", success: null });
    return;
  }

  // --- Build FormData ---
  const formData = new FormData();

  formData.append("nursery", currentUserId);
  formData.append("name", newItem.name);
  formData.append("itemCode", newItem.itemCode);
  formData.append("category", newItem.category);
  formData.append("quantity", parseInt(newItem.quantity).toString());
  formData.append("price", parseFloat(newItem.price).toFixed(2));
  formData.append("costPrice", parseFloat(newItem.costPrice).toFixed(2));
  formData.append("photo", newItem.photo);

  // ✅ Print all key-value pairs in FormData
  console.log("🧾 [DEBUG] FormData contents:");
  for (let [key, value] of formData.entries()) {
    console.log(`   ${key}:`, value);
  }

  try {
    console.log("🚀 [DEBUG] Sending POST request to /api/items/add ...");
    const response = await apiClient.post("/api/items/add", formData);

    console.log("✅ [DEBUG] Response received:", response.data);

    setFormState({
      loading: false,
      error: null,
      success: response.data.msg || "Item added successfully!",
    });

    // Reset form
    setNewItem({
      name: "",
      itemCode: "",
      category: CATEGORIES[0],
      quantity: "",
      price: "",
      costPrice: "",
      photo: null,
    });

    // Refresh inventory
    refetchItems();

  } catch (err) {
    console.error("❌ [DEBUG] Error adding item:", err.response?.data || err.message);

    const backendError =
      err.response?.data?.error ||
      err.response?.data?.msg ||
      "Failed to add item.";

    setFormState({ loading: false, error: backendError, success: null });
  }
};



  return (
    <div className="min-h-screen bg-gray-50 p-8"> {/* <-- FIX: Removed duplicate className */}
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-green-800">Inventory Management</h1>
          <Link
            to="/manager" // Link back to the main dashboard
            className="px-6 py-2 font-semibold text-white bg-green-600 rounded-lg shadow-md hover:bg-green-700 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Add Item Form Section */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Add New Item
          </h2>
          
          <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-7 gap-4 items-end">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                id="name"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              />
            </div>

            {/* Item Code (NEW FIELD) */}
            <div>
              <label htmlFor="itemCode" className="block text-sm font-medium text-gray-700">Item Code</label>
              <input
                type="text"
                id="itemCode"
                value={newItem.itemCode}
                onChange={(e) => setNewItem({ ...newItem, itemCode: e.target.value })}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              />
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
              <select
                id="category"
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 bg-white"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Quantity */}
            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Quantity</label>
              <input
                type="number"
                id="quantity"
                value={newItem.quantity}
                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                min="0"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              />
            </div>

            {/* Price (Selling) */}
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700">Selling Price ($)</label>
              <input
                type="number"
                id="price"
                value={newItem.price}
                onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                step="0.01"
                min="0"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              />
            </div>
            
            {/* Cost Price */}
            <div>
              <label htmlFor="costPrice" className="block text-sm font-medium text-gray-700">Cost Price ($)</label>
              <input
                type="number"
                id="costPrice"
                value={newItem.costPrice}
                onChange={(e) => setNewItem({ ...newItem, costPrice: e.target.value })}
                step="0.01"
                min="0"
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
              />
            </div>
            
            {/* Photo Input */}
            <div>
              <label htmlFor="photo" className="block text-sm font-medium text-gray-700">Photo</label>
              <input
                type="file"
                id="photo"
                accept="image/*"
                onChange={handleFileChange}
                required
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={formState.loading}
              className="w-full py-2 px-4 bg-green-600 text-white font-medium rounded-md shadow-md hover:bg-green-700 disabled:bg-gray-400 transition-colors"
            >
              {formState.loading ? 'Adding...' : 'Add Item'}
            </button>
          </form>

          {/* Form Feedback */}
          {formState.error && <p className="mt-4 text-sm text-red-600">{formState.error}</p>}
          {formState.success && <p className="mt-4 text-sm text-green-600">{formState.success}</p>}
        </div>


        {/* Items List Section */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Current Inventory
          </h2>

          {itemsLoading && <LoadingSpinner />}
          {itemsError && <ErrorDisplay error={itemsError} context="Fetching Inventory" />}

          {!itemsLoading && !itemsError && (
            items.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Photo</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                      {/* Add Actions column later (Edit/Delete) */}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {/* --- 4. Display the items --- */}
                    {items.map((item) => (
                      <tr key={item._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.photoUrl ? (
                            <img src={item.photoUrl} alt={item.name} className="h-10 w-10 object-cover rounded" />
                          ) : (
                            'N/A'
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.category}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.quantity}</td>
                         {/* Format price if available */}
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {typeof item.price === 'number' ? `$${item.price.toFixed(2)}` : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500">No inventory items found. Add some below!</p>
            )
          )}
        </div>

      </div>
    </div>
  );
}

export default InventoryPage;
