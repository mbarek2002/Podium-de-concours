import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authAPI = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password })
    return response.data
  },
  register: async (username, password, registrationKey) => {
    const response = await api.post('/auth/register', { 
      username, 
      password,
      registrationKey: registrationKey || undefined
    })
    return response.data
  },
}

export const teamsAPI = {
  getAll: async () => {
    const response = await api.get('/teams')
    return response.data
  },
  create: async (teamData) => {
    const response = await api.post('/teams', teamData)
    return response.data
  },
  update: async (id, teamData) => {
    const response = await api.put(`/teams/${id}`, teamData)
    return response.data
  },
  delete: async (id) => {
    const response = await api.delete(`/teams/${id}`)
    return response.data
  },
}

export default api

