 
import { useAuthStore } from '@/stores/auth'
import { hasRole, hasAnyRole } from '@/utils/constants/roles'

/**
 * Role-based access control guard
 * Redirects to unauthorized if user doesn't have required role
 */
export const roleGuard = (to, from, next) => {
  const authStore = useAuthStore()
  const requiredRole = to.meta.role
  
  // If no role requirement, proceed
  if (!requiredRole) {
    return next()
  }
  
  // Check if user is authenticated
  if (!authStore.isLoggedIn) {
    return next({
      name: 'login',
      query: { redirect: to.fullPath }
    })
  }
  
  // Check role access
  const hasAccess = Array.isArray(requiredRole) 
    ? hasAnyRole(authStore.userRole, requiredRole)
    : hasRole(authStore.userRole, requiredRole)
  
  if (!hasAccess) {
    console.warn(`Access denied for role ${authStore.userRole} to route ${to.path}`)
    return next('/unauthorized')
  }
  
  next()
}

/**
 * Check if user has specific role
 */
export const hasRoleAccess = (role) => {
  const authStore = useAuthStore()
  return hasRole(authStore.userRole, role)
}

/**
 * Check if user has any of the specified roles
 */
export const hasAnyRoleAccess = (roles) => {
  const authStore = useAuthStore()
  return hasAnyRole(authStore.userRole, roles)
}

/**
 * Require specific role for a route
 */
export const requireRole = (role) => {
  return (to, from, next) => {
    const authStore = useAuthStore()
    
    if (!authStore.isLoggedIn) {
      return next({
        name: 'login',
        query: { redirect: to.fullPath }
      })
    }
    
    if (!hasRole(authStore.userRole, role)) {
      return next('/unauthorized')
    }
    
    next()
  }
}

/**
 * Require any of the specified roles for a route
 */
export const requireAnyRole = (roles) => {
  return (to, from, next) => {
    const authStore = useAuthStore()
    
    if (!authStore.isLoggedIn) {
      return next({
        name: 'login',
        query: { redirect: to.fullPath }
      })
    }
    
    if (!hasAnyRole(authStore.userRole, roles)) {
      return next('/unauthorized')
    }
    
    next()
  }
}