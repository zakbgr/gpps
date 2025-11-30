 
import { useAuthStore } from '@/stores/auth'

/**
 * Authentication guard
 * Redirects to login if user is not authenticated
 */
export const authGuard = (to, from, next) => {
  const authStore = useAuthStore()
  
  // Check if route requires authentication
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  
  if (requiresAuth && !authStore.isLoggedIn) {
    // Redirect to login with return url
    next({
      name: 'login',
      query: { 
        redirect: to.fullPath !== '/login' ? to.fullPath : undefined 
      }
    })
  } else {
    next()
  }
}

/**
 * Check if user is authenticated
 * Useful for programmatic checks
 */
export const isAuthenticated = () => {
  const authStore = useAuthStore()
  return authStore.isLoggedIn
}

/**
 * Require authentication for a route
 * Can be used in route meta
 */
export const requireAuth = (to, from, next) => {
  return authGuard(to, from, next)
}