/**
 * Auth Service — handles registration, login, and user profile.
 *
 * NOTE: FastAPI's OAuth2PasswordRequestForm expects form-encoded data
 * (not JSON), so login uses URLSearchParams.
 */

import api from './api'

export const authService = {
  async register(email, password, fullName) {
    const { data } = await api.post('/auth/register', {
      email,
      password,
      full_name: fullName,
    })
    return data
  },

  async login(email, password) {
    // OAuth2PasswordRequestForm expects form-urlencoded with 'username' field
    const formData = new URLSearchParams()
    formData.append('username', email)
    formData.append('password', password)

    const { data } = await api.post('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    return data
  },

  async getMe() {
    const { data } = await api.get('/auth/me')
    return data
  },
}
