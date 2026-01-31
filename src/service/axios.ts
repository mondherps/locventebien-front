import axios, { type AxiosError } from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Interceptor REQUEST
 * → ajoute automatiquement le JWT si présent
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error),
)

/**
 * Interceptor RESPONSE
 * → gestion globale des erreurs (401, 403)
 */
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expiré / invalide
      localStorage.removeItem('token')

      // Évite boucle infinie
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  },
)

export default api
