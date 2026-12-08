import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

/** Intercepts the app's fetch calls in dev and answers the ones in handlers.ts. */
export const worker = setupWorker(...handlers)
