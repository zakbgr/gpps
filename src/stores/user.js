 
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ENDPOINTS, buildUrl } from '@/utils/api/endpoints'
import http from '@/utils/api/http'
import { USER_ROLES } from '@/utils/constants/roles'

export const useUserStore = defineStore('user', () => {
  // State
  const users = ref([])
  const currentUser = ref(null)
  const isLoading = ref(false)
  const pagination = ref({
    page: 1,
    page_size: 20,
    total: 0,
    total_pages: 0
  })
  const filters = ref({
    role: '',
    search: '',
    hospital: '',
    is_active: true
  })

  // Getters
  const studentUsers = computed(() => 
    users.value.filter(user => user.role === USER_ROLES.STUDENT)
  )
  const hospitalAdminUsers = computed(() => 
    users.value.filter(user => user.role === USER_ROLES.HOSPITAL_ADMIN)
  )
  const facultyAdminUsers = computed(() => 
    users.value.filter(user => user.role === USER_ROLES.FACULTY_ADMIN)
  )
  const activeUsers = computed(() => 
    users.value.filter(user => user.is_active)
  )
  const inactiveUsers = computed(() => 
    users.value.filter(user => !user.is_active)
  )

  // Actions
  const fetchUsers = async (params = {}) => {
    isLoading.value = true
    try {
      const response = await http.get(ENDPOINTS.USERS.BASE, {
        params: { ...pagination.value, ...filters.value, ...params }
      })
      
      users.value = response.data.results
      pagination.value = {
        page: response.data.current_page,
        page_size: response.data.page_size,
        total: response.data.total_count,
        total_pages: response.data.total_pages
      }
      
      return users.value
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const fetchUserById = async (userId) => {
    try {
      const response = await http.get(buildUrl(ENDPOINTS.USERS.BASE + '{id}/', { id: userId }))
      currentUser.value = response.data
      return currentUser.value
    } catch (error) {
      throw error
    }
  }

  const createUser = async (userData) => {
    try {
      const response = await http.post(ENDPOINTS.USERS.BASE, userData)
      users.value.unshift(response.data)
      return response.data
    } catch (error) {
      throw error
    }
  }

  const updateUser = async (userId, userData) => {
    try {
      const response = await http.put(
        buildUrl(ENDPOINTS.USERS.BASE + '{id}/', { id: userId }),
        userData
      )
      
      const index = users.value.findIndex(user => user.id === userId)
      if (index !== -1) {
        users.value[index] = response.data
      }
      
      if (currentUser.value?.id === userId) {
        currentUser.value = response.data
      }
      
      return response.data
    } catch (error) {
      throw error
    }
  }

  const deleteUser = async (userId) => {
    try {
      await http.delete(buildUrl(ENDPOINTS.USERS.BASE + '{id}/', { id: userId }))
      users.value = users.value.filter(user => user.id !== userId)
      return { success: true }
    } catch (error) {
      throw error
    }
  }

  const activateUser = async (userId) => {
    return await updateUser(userId, { is_active: true })
  }

  const deactivateUser = async (userId) => {
    return await updateUser(userId, { is_active: false })
  }

  const bulkAction = async (userIds, action) => {
    try {
      const response = await http.post(ENDPOINTS.USERS.BULK_ACTION, {
        user_ids: userIds,
        action
      })
      
      // Refresh users list
      await fetchUsers()
      
      return response.data
    } catch (error) {
      throw error
    }
  }

  const updateFilters = (newFilters) => {
    filters.value = { ...filters.value, ...newFilters }
  }

  const resetFilters = () => {
    filters.value = {
      role: '',
      search: '',
      hospital: '',
      is_active: true
    }
  }

  const exportUsers = async (format = 'csv') => {
    try {
      const response = await http.get(ENDPOINTS.USERS.BASE, {
        params: { ...filters.value, export: format },
        responseType: 'blob'
      })
      
      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `users_export.${format}`
      link.click()
      window.URL.revokeObjectURL(url)
      
      return { success: true }
    } catch (error) {
      throw error
    }
  }

  return {
    // State
    users,
    currentUser,
    isLoading,
    pagination,
    filters,

    // Getters
    studentUsers,
    hospitalAdminUsers,
    facultyAdminUsers,
    activeUsers,
    inactiveUsers,

    // Actions
    fetchUsers,
    fetchUserById,
    createUser,
    updateUser,
    deleteUser,
    activateUser,
    deactivateUser,
    bulkAction,
    updateFilters,
    resetFilters,
    exportUsers
  }
})