import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        //
        // THIS IS THE FIX. YOUR PORT IS 5000, NOT 8080.
        //
        target: 'http://localhost:5000', 
        changeOrigin: true, 
        secure: false,      
      },
    },
  },
})

