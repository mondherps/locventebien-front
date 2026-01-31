import api from '@/service/axios'

interface LoginResponse {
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

  localStorage.setItem('token', token)
}

/**
 * LOGOUT
 * → supprime le token
 */
export const logout = (): void => {
  localStorage.removeItem('token')
}

/**
 * Vérifie si l'utilisateur est connecté
 */
export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('token')
}
