import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:5000/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  headers: {
    Accept: 'application/json',
  },
})

// ---------------------------------------------------------------------------
// Request interceptor — attach JWT bearer token from localStorage
// ---------------------------------------------------------------------------
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('acv_token')
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ---------------------------------------------------------------------------
// Response interceptor — normalize errors, handle 401 (expired/invalid auth)
// ---------------------------------------------------------------------------
export interface ApiErrorShape {
  status: number
  message: string
  details?: unknown
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; error?: string }>) => {
    const status = error.response?.status ?? 0
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Unexpected network error'

    if (status === 401) {
      localStorage.removeItem('acv_token')
      localStorage.removeItem('acv_user')
      // Avoid redirect loops if we're already on the login screen
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }

    const normalized: ApiErrorShape = { status, message, details: error.response?.data }
    return Promise.reject(normalized)
  },
)

export default apiClient
