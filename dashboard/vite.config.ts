import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path' // You need to import 'path'

export default defineConfig({
  server: {
    proxy: {
      '/api/v1': {
        target: 'http://localhost:3000',
        changeOrigin: false,
      }
    }
  },
  plugins: [
    react(),
    tailwindcss()
  ],
  // Add this 'resolve' section to fix the hook error
  resolve: {
    alias: {
      react: path.resolve('./node_modules/react'),
    },
  },
})