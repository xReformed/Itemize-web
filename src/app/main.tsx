import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/index.css'
import { App } from './App'

/**
 * In dev, answer API calls the backend doesn't serve yet with mock data
 * (src/mocks/handlers.ts). Calls without a mock still reach the backend.
 * Set VITE_API_MOCKS=false in .env.local to send everything to the backend.
 */
async function startMockApi() {
  if (!import.meta.env.DEV || import.meta.env.VITE_API_MOCKS === 'false') return
  const { worker } = await import('@/mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
}

// Wait for the mocks before the first render, so the first requests are caught.
startMockApi().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
