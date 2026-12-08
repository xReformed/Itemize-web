import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { msw } from 'msw/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Serves the mock API's service worker script in dev; production builds leave it out.
    { ...msw({ mode: 'worker-only' }), apply: 'serve' },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Forward API calls to the Itemize-core backend (`dotnet run --project src/Itemize.Api`).
    // The browser only talks to this dev server, so there's no CORS and login cookies just work.
    proxy: {
      '/api': 'http://localhost:5165',
    },
  },
})
