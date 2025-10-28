import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

// The "persist" middleware will save this store's data
// to localStorage, so the user stays logged in.

const useAuthStore = create(
  persist(
    (set, get) => ({
      // --- 1. STATE ---
      user: null,
      token: null,
      isLoading: false,
      error: null,
      
      // isAuthenticated is a "derived" value
      isAuthenticated: () => get().token !== null,

      // --- 2. ACTIONS ---
      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          //
          // I am STILL guessing this route.
          // CHECK YOUR BACKEND ROUTES and fix '/api/v1/auth/login' if it's wrong.
          //
          const response = await axios.post('/api/auth/login', {
            email,
            password
          });

          const { user, token } = response.data; // Adjust if your backend's response structure is different
          
          set({ user, token, isLoading: false, error: null });
          console.log('AuthStore: Login successful', { user, token });

        } catch (err) {
          const errorMsg = err.response?.data?.message || err.message || 'Login failed';
          set({ isLoading: false, error: errorMsg });
          console.error('AuthStore: Login failed', errorMsg);
        }
      },

      logout: () => {
        set({ user: null, token: null, error: null });
        // The "persist" middleware will clear localStorage
        console.log('AuthStore: Logged out');
      },
    }),
    {
      name: 'auth-storage', // name of the item in localStorage
    }
  )
);

export default useAuthStore;
