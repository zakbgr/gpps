import { createPinia } from 'pinia'

const pinia = createPinia()

export default pinia

// Export all stores for easy importing
export { useAuthStore } from './auth.js'
export { useUserStore } from './user.js'
export { useApplicationsStore } from './applications.js'
export { useInternshipAnnouncementsStore } from './internshipAnnouncements.js'
export { useNotificationsStore } from './notifications.js'
export { useEvaluationsStore } from './evaluations.js'
export { useDocumentsStore } from './documents.js'
export { useMessagesStore } from './messages.js'