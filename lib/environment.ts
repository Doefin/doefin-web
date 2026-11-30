import 'server-only'

/**
 * The Doefin API this deployment reads. Each environment reads only its own backend:
 * Amplify sets DOFIN_API_BASE_URL to the staging API on staging and to the production
 * API in production. The default serves local development only.
 *
 * Server-side only: client components receive the value as a prop, so a browser on
 * staging never calls the production API.
 */
export const apiBaseUrl = () => (process.env.DOFIN_API_BASE_URL || 'https://api.doefin.com').replace(/\/+$/, '')
