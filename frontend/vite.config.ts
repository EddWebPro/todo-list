import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    host: true, // expose on the LAN (binds 0.0.0.0) — prints a Network URL
    proxy: {
      // dev: forward API calls to the Go backend so the browser stays same-origin
      '/api': { target: 'http://localhost:8080', changeOrigin: true },
    },
  },
})
