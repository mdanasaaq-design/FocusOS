import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              test: /[\\/]node_modules[\\/](?:@firebase|firebase)[\\/]/,
              name: (moduleId) => {
                if (/[\\/]@firebase[\\/](?:firestore|webchannel-wrapper)[\\/]/.test(moduleId)) return 'firebase-firestore'
                if (/[\\/]@firebase[\\/]auth[\\/]/.test(moduleId)) return 'firebase-auth'
                return 'firebase-core'
              },
              minSize: 20_000,
              maxSize: 450_000,
              priority: 20,
            },
          ],
        },
      },
    },
  },
})
