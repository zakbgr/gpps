import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { http } from '@/utils/api/http'
import { NOTIFICATION_ENDPOINTS } from '@/utils/api/endpoints'

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Computed properties
  const unreadCount = computed(() => 
    notifications.value.filter(notification => !notification.read).length
  )
  
  const importantCount = computed(() => 
    notifications.value.filter(notification => notification.priority === 'high' && !notification.read).length
  )

  // Methods
  const fetchNotifications = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await http.get(NOTIFICATION_ENDPOINTS.BASE)
      notifications.value = response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des notifications'
      console.error('Error fetching notifications:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const response = await http.get(NOTIFICATION_ENDPOINTS.UNREAD_COUNT)
      return response.data.count
    } catch (err) {
      console.error('Error fetching unread count:', err)
      return 0
    }
  }

  const markAsRead = async (notificationId) => {
    try {
      await http.post(NOTIFICATION_ENDPOINTS.MARK_READ, { notification_id: notificationId })
      const notification = notifications.value.find(n => n.id === notificationId)
      if (notification) {
        notification.read = true
      }
    } catch (err) {
      console.error('Error marking notification as read:', err)
    }
  }

  const markAllAsRead = async () => {
    try {
      await http.post(NOTIFICATION_ENDPOINTS.MARK_ALL_READ)
      notifications.value.forEach(notification => {
        notification.read = true
      })
    } catch (err) {
      console.error('Error marking all notifications as read:', err)
    }
  }

  const deleteNotification = async (notificationId) => {
    try {
      await http.delete(`${NOTIFICATION_ENDPOINTS.BASE}${notificationId}/`)
      notifications.value = notifications.value.filter(n => n.id !== notificationId)
    } catch (err) {
      console.error('Error deleting notification:', err)
    }
  }

  const addNotification = (notification) => {
    notifications.value.unshift(notification)
  }

  return {
    // State
    notifications,
    loading,
    error,
    
    // Computed
    unreadCount,
    importantCount,
    
    // Methods
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification
  }
})