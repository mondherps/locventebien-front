import api from './axios'

export async function getMe() {
  const response = await api.get('/api/users/me')
  return response.data
}
