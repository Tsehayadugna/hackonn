import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: false,
    // Proxy API requests in development so the frontend can call /api/*
    // without CORS issues and without hardcoding localhost:5000 everywhere.
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      }
    }
  },
  preview: {
    port: 3000
  },
  build: {
    // Output to dist/ (default)
    outDir: 'dist',
    // Generate source maps only in development
    sourcemap: false
  }
})
