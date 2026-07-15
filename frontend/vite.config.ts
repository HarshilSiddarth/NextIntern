import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

declare const process: {
  env: {
    DOCKER_ENV?: string
  }
}

const backendTarget = process.env.DOCKER_ENV === 'true'
  ? 'http://backend:8000'
  : 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
        secure: false,
      },
    },
  },
})