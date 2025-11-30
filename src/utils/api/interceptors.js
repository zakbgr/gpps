 
import { http } from './http'

// Progress interceptor for file uploads
export const setupProgressInterceptor = (store) => {
  return http.interceptors.request.use(
    (config) => {
      if (config.data instanceof FormData) {
        config.onUploadProgress = (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          )
          // Update progress in store or component
          if (config.uploadProgressKey) {
            store.commit('setUploadProgress', {
              key: config.uploadProgressKey,
              progress
            })
          }
        }
      }
      return config
    },
    (error) => Promise.reject(error)
  )
}

// Response caching interceptor
const cache = new Map()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

export const setupCacheInterceptor = () => {
  return http.interceptors.request.use(
    (config) => {
      if (config.method === 'get' && config.cache) {
        const cacheKey = JSON.stringify({
          url: config.url,
          params: config.params
        })
        
        const cached = cache.get(cacheKey)
        if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
          console.log('📦 Serving from cache:', cacheKey)
          return Promise.resolve(cached.response)
        }
        
        config.cacheKey = cacheKey
      }
      return config
    }
  )
}

// Cache response
http.interceptors.response.use(
  (response) => {
    if (response.config.cacheKey) {
      cache.set(response.config.cacheKey, {
        response,
        timestamp: Date.now()
      })
    }
    return response
  }
)