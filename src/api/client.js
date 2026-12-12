import { create } from 'axios'
import { API_URL } from './config'

export const api = create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
})

// The token lives in AuthContext; it registers getters/handlers here so every
// request carries "Authorization: Bearer <jwt>" without passing it around.
let getToken = () => null
let onUnauthorized = () => {}

export function configureAuth({ tokenGetter, unauthorizedHandler }) {
  getToken = tokenGetter
  onUnauthorized = unauthorizedHandler
}

api.interceptors.request.use(config => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  error => {
    const status = error.response?.status
    const isAuthCall = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/register')
    // Expired / invalid token on a protected route -> log out
    if (status === 401 && !isAuthCall) onUnauthorized()
    return Promise.reject(error)
  }
)

// Turns any axios error into a message a user can understand
export function getErrorMessage(error) {
  if (error.response) {
    return error.response.data?.message || `Request failed (HTTP ${error.response.status})`
  }
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond.'
  if (error.request) {
    return `Cannot reach the server at ${API_URL}. Check that the backend is running and that your phone is on the same Wi-Fi.`
  }
  return error.message || 'Something went wrong.'
}

// ---- Endpoints (same REST API as the web app) ----
export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }).then(r => r.data),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }).then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data.user)
}

export const productApi = {
  list: ({ category, search } = {}) =>
    api.get('/products', { params: { category: category || undefined, search: search || undefined } }).then(r => r.data),
  get: id => api.get(`/products/${id}`).then(r => r.data)
}

export const orderApi = {
  create: (customer, items) =>
    api.post('/orders', { customer, items: items.map(i => ({ id: i.id, quantity: i.quantity })) }).then(r => r.data),
  mine: () => api.get('/orders/mine').then(r => r.data)
}
