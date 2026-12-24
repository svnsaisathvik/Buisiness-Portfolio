import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Two pages: / (for clients) and /research/ (résumé & research, for recruiters).
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        research: fileURLToPath(new URL('./research/index.html', import.meta.url)),
      },
    },
  },
})
