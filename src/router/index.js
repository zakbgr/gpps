import { createRouter, createWebHistory } from 'vue-router'
import { USER_ROLES } from '@/utils/constants/roles'

// Import route modules
import authRoutes from './routes/auth'
import studentRoutes from './routes/student'
import hospitalRoutes from './routes/hospital'
import adminRoutes from './routes/admin'
import sharedRoutes from './routes/shared'

const routes = [
  // Route groups
  ...authRoutes,
  ...studentRoutes,
  ...hospitalRoutes,
  ...adminRoutes,
  ...sharedRoutes,
  
  // 404 fallback
  { 
    path: '/:pathMatch(.*)*', 
    name: 'not-found',
    component: () => import('@/views/errors/NotFound.vue'),
    meta: { title: 'Page Not Found' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// Route guards
router.beforeEach(async (to, from, next) => {
  // Import auth store inside the guard to avoid circular dependencies
  const { useAuthStore } = await import('@/stores/auth')
  const authStore = useAuthStore()
  
  // Handle root path redirection
  if (to.path === '/') {
    if (!authStore.isInitialized) {
      await authStore.initializeAuth()
    }
    
    if (authStore.isLoggedIn) {
      // Redirect to role-specific dashboard - safely access userRole
      const userRole = authStore.userRole
      if (userRole) {
        switch (userRole) {
          case 'student':
            return next('/student/dashboard')
          case 'supervisor':
          case 'hospital_admin':
            return next('/hospital/dashboard')
          case 'faculty_admin':
          case 'super_admin':
            return next('/admin/dashboard')
          default:
            return next('/login')
        }
      } else {
        return next('/login')
      }
    } else {
      return next('/login')
    }
  }
  
  // Check if route requires authentication
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiredRole = to.meta.role
  const guestOnly = to.meta.guestOnly
  
  // Initialize auth state if not already done
  if (!authStore.isInitialized) {
    await authStore.initializeAuth()
  }
  
  // Redirect authenticated users away from guest-only pages (login, register)
  if (guestOnly && authStore.isLoggedIn) {
    // Safely get user role with fallback
    const userRole = authStore.userRole
    
    if (userRole) {
      switch (userRole) {
        case 'student':
          return next('/student/dashboard')
        case 'supervisor':
        case 'hospital_admin':
          return next('/hospital/dashboard')
        case 'faculty_admin':
        case 'super_admin':
          return next('/admin/dashboard')
        default:
          return next('/dashboard')
      }
    } else {
      return next('/dashboard')
    }
  }
  
  // Redirect unauthenticated users to login for protected routes
  if (requiresAuth && !authStore.isLoggedIn) {
    return next({ 
      name: 'login',
      query: { redirect: to.fullPath }
    })
  }
  
  // Check role-based access - safely handle userRole
  if (requiresAuth && requiredRole && authStore.userRole) {
    const hasAccess = Array.isArray(requiredRole) 
      ? requiredRole.includes(authStore.userRole)
      : authStore.userRole === requiredRole
    
    if (!hasAccess) {
      return next('/unauthorized')
    }
  }
  
  // Set page title
  if (to.meta.title) {
    document.title = to.meta.title + ' - Medical Internship'
  }
  
  next()
})

export default router