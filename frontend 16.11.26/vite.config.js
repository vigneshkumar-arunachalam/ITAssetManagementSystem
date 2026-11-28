import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cwd } from 'node:process'
import tailwindcss from '@tailwindcss/vite' // Add this line

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, cwd(), '')
  const apiOrigin = new URL(
    env.VITE_API_URL || 'http://localhost:5000/ASSETAPI/api',
  ).origin

  return {
    plugins: [react(),  tailwindcss(),],
    base: './',
    server: {
      proxy: {
        '/ASSETAPI': {
          target: apiOrigin,
          changeOrigin: true,
        },
      },
    },
  }
})
