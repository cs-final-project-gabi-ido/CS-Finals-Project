import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    https: process.env.VITE_DEV_HTTPS === 'true' ? {
      key: process.env.VITE_DEV_SSL_KEY && process.env.VITE_DEV_SSL_KEY.replace(/\\n/g, '\n'),
      cert: process.env.VITE_DEV_SSL_CERT && process.env.VITE_DEV_SSL_CERT.replace(/\\n/g, '\n')
    } : false,
    proxy: {
      '/auth': {
        target: process.env.VITE_API_BASE_URL || 'http://localhost:8000',
        changeOrigin: true
      }
    }
  }
})
