import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

import { nodePolyfills } from 'vite-plugin-node-polyfills'

// https://vite.dev/config/
export default defineConfig({
  server: { 
    // https removed for local dev
  },
  plugins: [
    react(),
    nodePolyfills(), 
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}', 'assets/**/*']
      },
      manifest: {
        name: 'Rural Telemedicine',
        short_name: 'TeleMed',
        description: 'Rural Telemedicine App with Offline Support',
        theme_color: '#4F46E5',
        icons: [
          {
            src: '/vite.svg',
            sizes: '192x192',
            type: 'image/svg+xml'
          }
        ]
      }
    })
  ]
})
