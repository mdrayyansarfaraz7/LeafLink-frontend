import { useState, useEffect, useCallback } from 'react';
import apiClient from '../api/apiClient.js'; // Use the authenticated client

/**
 * A custom hook for making authenticated API requests.
 * @param {string | null} url - The API endpoint to call (e.g., '/api/nurseries').
 * If the URL is null, the request will not be made.
 */
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false); // Start as false
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    // Only run if the URL is not null
    if (!url) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get(url);
      setData(response.data);
    } catch (err) {
      console.error("useFetch Error:", err);
      setError(err);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    fetchData();
  }, [fetchData]); // This will re-run whenever the URL changes

  // Return the state and a function to refetch manually
  return { data, loading, error, refetch: fetchData };
}

export default useFetch;

