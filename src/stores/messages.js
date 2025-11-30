import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { http } from '@/utils/api/http'
import { NOTIFICATION_ENDPOINTS } from '@/utils/api/endpoints'

export const useMessagesStore = defineStore('messages', () => {
  const messages = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Computed properties
  const unreadCount = computed(() => 
    messages.value.filter(message => !message.read).length
  )
  
  const importantMessagesCount = computed(() => 
    messages.value.filter(message => message.priority === 'high' && !message.read).length
  )

  // Methods
  const fetchMessages = async () => {
    loading.value = true
    error.value = null
    try {
      // Using notifications endpoint for messages since no specific messages endpoint exists
      const response = await http.get(NOTIFICATION_ENDPOINTS.BASE)
      // Filter notifications that are message types
      messages.value = response.data.filter(notification => 
        notification.type === 'message' || notification.category === 'message'
      )
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des messages'
      console.error('Error fetching messages:', err)
    } finally {
      loading.value = false
    }
  }

  const markAsRead = async (messageId) => {
    try {
      await http.post(NOTIFICATION_ENDPOINTS.MARK_READ, { notification_id: messageId })
      const message = messages.value.find(m => m.id === messageId)
      if (message) {
        message.read = true
      }
    } catch (err) {
      console.error('Error marking message as read:', err)
    }
  }

  const deleteMessage = async (messageId) => {
    try {
      await http.delete(`${NOTIFICATION_ENDPOINTS.BASE}${messageId}/`)
      messages.value = messages.value.filter(m => m.id !== messageId)
    } catch (err) {
      console.error('Error deleting message:', err)
    }
  }

  const getMessageById = (messageId) => {
    return messages.value.find(message => message.id === messageId)
  }

  return {
    // State
    messages,
    loading,
    error,
    
    // Computed
    unreadCount,
    importantMessagesCount,
    
    // Methods
    fetchMessages,
    markAsRead,
    deleteMessage,
    getMessageById
  }
})