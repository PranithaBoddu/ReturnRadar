import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.PROD ? '/api' : (import.meta.env.VITE_API_URL || 'http://localhost:5000/api'),
  withCredentials: true,
  timeout: 15000,
})

export function apiMessage(error) {
  if (error.response?.status === 429) return 'Too many attempts. Try again in 15 minutes.'
  return error.response?.data?.message || 'Could not reach ReturnRadar. Please try again.'
}

export default api
