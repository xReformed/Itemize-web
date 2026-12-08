/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Where API calls go, e.g. "/api" (see .env.example). */
  readonly VITE_API_URL?: string
  /** "false" sends every API call to the real backend instead of the dev mocks. */
  readonly VITE_API_MOCKS?: string
}
