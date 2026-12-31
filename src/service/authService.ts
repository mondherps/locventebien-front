import { isAxiosError } from 'axios'
import api from '@/service/axios'
import { clearToken, isLoggedIn, setToken } from '@/service/session'

export interface LoginResponse {
  token: string
}

/**
 * LOGIN
 * → appelle le backend
 * → stocke le token
 */
export const login = async (email: string, password: string): Promise<void> => {
  const response = await api.post<LoginResponse>('/api/auth/login', {
    email,
    password,
  })

  const token = response.data.token

  if (!token) {
    throw new Error('Token non reçu')
  }

  setToken(token)
}

/**
 * Message à afficher quand la connexion échoue
 */
export function loginErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const status = error.response?.status

    if (status === 400 || status === 401) return 'Email ou mot de passe incorrect.'

    if (
      !error.response ||
      error.code === 'ECONNABORTED' ||
      error.code === 'ETIMEDOUT' ||
      status === 502 ||
      status === 503 ||
      status === 504
    ) {
      return 'Serveur indisponible pour le moment. Réessayez dans un instant.'
    }
  }

  return 'Connexion impossible. Réessayez.'
}

/**
 * LOGOUT
 * → supprime le token
 */
export const logout = (): void => {
  clearToken()
}

/**
 * Vérifie si l'utilisateur est connecté
 */
export const isAuthenticated = (): boolean => {
  return isLoggedIn.value
}
