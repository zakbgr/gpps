import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add auth token
http.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      window.location.href = '/login'
    }
    
    // Handle Django REST Framework error format
    if (error.response?.data) {
      const data = error.response.data
      
      // Convert Django errors to readable format
      if (typeof data === 'object') {
        if (data.detail) {
          error.djangoMessage = data.detail
        } else if (data.non_field_errors) {
          error.djangoMessage = data.non_field_errors[0]
        } else {
          // Handle field-specific errors
          const fieldErrors = Object.keys(data).map(field => {
            return `${field}: ${Array.isArray(data[field]) ? data[field].join(', ') : data[field]}`
          })
          if (fieldErrors.length > 0) {
            error.djangoMessage = fieldErrors.join('; ')
          }
        }
      }
    }
    
    return Promise.reject(error)
  }
)

export default http