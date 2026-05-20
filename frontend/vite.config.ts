import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    port: 5173,
    proxy: {
      // Forward all /api/* calls to the backend during local dev.
      // Backend serves routes under /api (no /v1 prefix).
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        ws: true,
        // Do NOT rewrite — keep /api prefix so FastAPI can match routes.
      },
      '/audio': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  },
  build: {
    // Raise the chunk size warning threshold for the 3D graph chunk
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // ── Isolate the heavy 3D/Three.js ecosystem into its own chunk ──
          // This chunk is only loaded when KnowledgeHub is visited.
          // It gets its own long-term cache entry independent of app updates.
          if (
            id.includes('three') ||
            id.includes('react-force-graph') ||
            id.includes('force-graph') ||
            id.includes('d3-force') ||
            id.includes('d3-quadtree') ||
            id.includes('d3-timer')
          ) {
            return 'vendor-3d-graph';
          }
          // ── React core in its own stable chunk ──
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react';
          }
          // ── Redux / state management ──
          if (id.includes('@reduxjs') || id.includes('react-redux')) {
            return 'vendor-redux';
          }
          // ── Data fetching ──
          if (id.includes('@tanstack/react-query')) {
            return 'vendor-query';
          }
          // ── HTTP client ──
          if (id.includes('/node_modules/axios/')) {
            return 'vendor-http';
          }
          // ── Charts ──
          if (id.includes('recharts') || id.includes('victory-vendor')) {
            return 'vendor-charts';
          }
        },
      },
    },
  },
})

