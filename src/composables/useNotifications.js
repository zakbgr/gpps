 
import { ref } from 'vue'
import { useNotificationsStore } from '@/stores/notifications'

export function useNotifications() {
  const notificationsStore = useNotificationsStore()

  // Local state for toast notifications
  const toasts = ref([])

  // Store actions
  const fetchNotifications = async () => {
    return await notificationsStore.fetchNotifications()
  }

  const fetchUnreadCount = async () => {
    return await notificationsStore.fetchUnreadCount()
  }

  const markAsRead = async (notificationId) => {
    return await notificationsStore.markAsRead(notificationId)
  }

  const markAllAsRead = async () => {
    return await notificationsStore.markAllAsRead()
  }

  // Toast notifications
  const showToast = (message, type = 'info', duration = 5000) => {
    const id = Date.now().toString()
    const toast = {
      id,
      message,
      type,
      duration
    }

    toasts.value.push(toast)

    // Auto remove
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }

    return id
  }

  const showSuccess = (message, duration = 5000) => {
    return showToast(message, 'success', duration)
  }

  const showError = (message, duration = 7000) => {
    return showToast(message, 'error', duration)
  }

  const showWarning = (message, duration = 6000) => {
    return showToast(message, 'warning', duration)
  }

  const showInfo = (message, duration = 5000) => {
    return showToast(message, 'info', duration)
  }

  const removeToast = (id) => {
    const index = toasts.value.findIndex(toast => toast.id === id)
    if (index !== -1) {
      toasts.value.splice(index, 1)
    }
  }

  const clearToasts = () => {
    toasts.value = []
  }

  // Real-time notifications
  const setupRealTime = () => {
    // This would connect to WebSocket or SSE for real-time notifications
    console.log('Setting up real-time notifications...')
    
    // Example: Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      notificationsStore.fetchUnreadCount()
    }, 30000)

    return () => clearInterval(interval)
  }

  return {
    // Store state
    notifications: notificationsStore.notifications,
    unreadCount: notificationsStore.unreadCount,
    isLoading: notificationsStore.isLoading,

    // Store getters
    unreadNotifications: notificationsStore.unreadNotifications,
    readNotifications: notificationsStore.readNotifications,
    importantNotifications: notificationsStore.importantNotifications,

    // Store actions
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,

    // Toast notifications
    toasts,
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeToast,
    clearToasts,

    // Real-time
    setupRealTime
  }
}