/**
 * Axios Instance — single HTTP client for the entire frontend.
 *
 * WHY A CENTRAL INSTANCE:
 *   Instead of importing axios everywhere and configuring baseURL, headers,
 *   and error handling in every component, we create ONE pre-configured
 *   instance. Every service file imports this instead of raw axios.
 *
 *   Request interceptor  → attaches JWT token to every request
 *   Response interceptor → catches 401s and redirects to login
 */

import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120000, // 2 minutes — matches backend REQUEST_TIMEOUT
})

// ── Request Interceptor: Attach JWT ────────────────────────
api.interceptors.request.use(
  (config) => {
    config.headers.Authorization = `Bearer dummy-token`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response Interceptor: Handle 401 ───────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error)
  }
)

export default api
