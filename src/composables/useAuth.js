 
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { USER_ROLES, hasRole, hasAnyRole } from '@/utils/constants/roles'

export function useAuth() {
  const router = useRouter()
  const authStore = useAuthStore()

  // Computed properties
  const user = computed(() => authStore.user)
  const isAuthenticated = computed(() => authStore.isLoggedIn)
  const userRole = computed(() => authStore.userRole)
  const isLoading = computed(() => authStore.isLoading)
  const userName = computed(() => authStore.userName)

  // Role checkers
  const isStudent = computed(() => authStore.isStudent)
  const isHospitalAdmin = computed(() => authStore.isHospitalAdmin)
  const isFacultyAdmin = computed(() => authStore.isFacultyAdmin)
  const isSuperAdmin = computed(() => authStore.isSuperAdmin)
  const isSupervisor = computed(() => authStore.isSupervisor)

  // Methods
  const login = async (credentials) => {
    try {
      const result = await authStore.login(credentials)
      await redirectAfterLogin()
      return result
    } catch (error) {
      throw error
    }
  }

  const register = async (userData) => {
    try {
      const result = await authStore.register(userData)
      return result
    } catch (error) {
      throw error
    }
  }

  const logout = async () => {
    await authStore.logout()
  }

  const updateProfile = async (profileData) => {
    try {
      const result = await authStore.updateProfile(profileData)
      return result
    } catch (error) {
      throw error
    }
  }

  const changePassword = async (passwordData) => {
    try {
      const result = await authStore.changePassword(passwordData)
      return result
    } catch (error) {
      throw error
    }
  }

  const resetPassword = async (email) => {
    try {
      const result = await authStore.resetPassword(email)
      return result
    } catch (error) {
      throw error
    }
  }

  const checkRole = (role) => {
    return hasRole(userRole.value, role)
  }

  const checkAnyRole = (roles) => {
    return hasAnyRole(userRole.value, roles)
  }

  const redirectAfterLogin = () => {
    const redirect = router.currentRoute.value.query.redirect
    if (redirect) {
      return router.push(redirect)
    }

    // Redirect based on role
    switch (userRole.value) {
      case USER_ROLES.STUDENT:
        return router.push('/student/dashboard')
      case USER_ROLES.HOSPITAL_ADMIN:
      case USER_ROLES.SUPERVISOR:
        return router.push('/hospital/dashboard')
      case USER_ROLES.FACULTY_ADMIN:
      case USER_ROLES.SUPER_ADMIN:
        return router.push('/admin/dashboard')
      default:
        return router.push('/dashboard')
    }
  }

  const requireAuth = (to, from, next) => {
    if (!isAuthenticated.value) {
      next({
        name: 'login',
        query: { redirect: to.fullPath }
      })
    } else {
      next()
    }
  }

  const requireRole = (roles) => {
    return (to, from, next) => {
      if (!isAuthenticated.value) {
        next({
          name: 'login',
          query: { redirect: to.fullPath }
        })
      } else if (!checkAnyRole(roles)) {
        next('/unauthorized')
      } else {
        next()
      }
    }
  }

  const requireGuest = (to, from, next) => {
    if (isAuthenticated.value) {
      next('/dashboard')
    } else {
      next()
    }
  }

  return {
    // State
    user,
    isAuthenticated,
    userRole,
    isLoading,
    userName,

    // Role getters
    isStudent,
    isHospitalAdmin,
    isFacultyAdmin,
    isSuperAdmin,
    isSupervisor,

    // Methods
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    resetPassword,
    checkRole,
    checkAnyRole,
    redirectAfterLogin,
    requireAuth,
    requireRole,
    requireGuest
  }
}