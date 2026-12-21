import axios from 'axios'
import { API_URL as BASE_URL } from '@/config'

const API_URL = `${BASE_URL}/api/auth`

const login = async (email, password) => {
  const response = await axios.post(`${API_URL}/login`, {
    email,
    password,
  })

  if (response.data.token) {
    localStorage.setItem('token', response.data.token)
  }

  return response.data
}

const logout = () => {
  localStorage.removeItem('token')
}

const getToken = () => {
  return localStorage.getItem('token')
}

export default {
  login,
  logout,
  getToken,
}
