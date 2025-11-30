import { useAuthStore } from '@/stores/auth'

export const authGuard = (to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    next({
      name: 'login',
      query: { redirect: to.fullPath }
    })
  } else {
    next()
  }
}

export const roleGuard = (to, from, next) => {
  const authStore = useAuthStore()
  const requiredRole = to.meta.role
  
  if (requiredRole) {
    const hasAccess = Array.isArray(requiredRole) 
      ? requiredRole.includes(authStore.userRole)
      : authStore.userRole === requiredRole
    
    if (!hasAccess) {
      next('/unauthorized')
      return
    }
  }
  
  next()
}

export const guestGuard = (to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.guestOnly && authStore.isLoggedIn) {
    next('/dashboard')
  } else {
    next()
  }
}