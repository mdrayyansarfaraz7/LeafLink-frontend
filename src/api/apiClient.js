import axios from 'axios';
import useAuthStore from '../Store/AuthStore.js';

// 1. Create the client
const apiClient = axios.create({
  // The 'proxy' in vite.config.js handles the base URL
  // so we can just use relative paths.
  baseURL: '/', 
});

// 2. Create an "Interceptor"
// This is a "checkpoint" that every single request
// must pass through before it is sent.
apiClient.interceptors.request.use(
  (config) => {
    // 3. Get the token from your "brain" (AuthStore)
    const token = useAuthStore.getState().token;

    // 4. If the token exists, add it to the 'Authorization' header
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    // This will handle any errors *before* the request is sent
    return Promise.reject(error);
  }
);

export default apiClient;
