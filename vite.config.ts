/// <reference types="vitest" />

import legacy from '@vitejs/plugin-legacy'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    legacy()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // ✅ PROXY PARA /api (evita CORS en localhost)
  server: {
    proxy: {
      '/api': {
        target: 'https://arma2.com.mx',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/api/, '/SIA/API'),
      }
    }
  },

  test: {
    globals: true,
    environment: 'jsdom'
  }
})
