import axios, { type AxiosError } from 'axios'
import { API_TIMEOUT_MS, API_URL } from '@/config'
import { t } from '@/i18n'
import { clearToken, getToken } from '@/service/session'

const api = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT_MS,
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
    const token = getToken()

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
      console.log('Token expiré ou invalide, redirection vers login')
      clearToken()
      localStorage.removeItem('user')

      // Évite boucle infinie
      if (window.location.pathname !== '/login') {
        alert(t('login.sessionExpired'))
        window.location.href = '/login'
      }
    }

    // 403 = authentifié mais non autorisé
    // On ne déconnecte PAS l'utilisateur ici.
    if (error.response?.status === 403) {
      console.log('Accès refusé (403) : droits insuffisants pour cette action')
    }

    return Promise.reject(error)
  },
)

export default api
