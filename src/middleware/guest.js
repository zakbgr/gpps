 
import { useAuthStore } from '@/stores/auth'

/**
 * Guest guard
 * Redirects authenticated users away from guest-only pages
 */
export const guestGuard = (to, from, next) => {
  const authStore = useAuthStore()
  
  // Check if route is guest-only
  const guestOnly = to.matched.some(record => record.meta.guestOnly)
  
  if (guestOnly && authStore.isLoggedIn) {
    // Redirect to appropriate dashboard
    next('/dashboard')
  } else {
    next()
  }
}

/**
 * Check if user is guest (not authenticated)
 */
export const isGuest = () => {
  const authStore = useAuthStore()
  return !authStore.isLoggedIn
}

/**
 * Require guest status for a route
 */
export const requireGuest = (to, from, next) => {
  return guestGuard(to, from, next)
}

/**
 * Redirect authenticated users
 * Useful for login/register pages
 */
export const redirectIfAuthenticated = (to, from, next) => {
  const authStore = useAuthStore()
  
  if (authStore.isLoggedIn) {
    const redirect = to.query.redirect
    if (redirect) {
      next(redirect)
    } else {
      next('/dashboard')
    }
  } else {
    next()
  }
}