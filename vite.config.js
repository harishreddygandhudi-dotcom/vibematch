import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api/counselor': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true
      },
      '/api/tts': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true
      },
      '/api/ollama': {
        target: 'http://127.0.0.1:11434',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ollama/, '')
      },
      '/api': 'http://127.0.0.1:8001'
    }
  },
  preview: {
    port: 3000,
    host: true,
    proxy: {
      '/api/counselor': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true
      },
      '/api/tts': {
        target: 'http://127.0.0.1:8002',
        changeOrigin: true
      },
      '/api/ollama': {
        target: 'http://127.0.0.1:11434',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ollama/, '')
      }
    }
  }
})
