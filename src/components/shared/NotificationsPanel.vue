<template>
  <div class="notifications-panel" v-click-outside="handleClickOutside">
    <div class="notifications-header">
      <h3>Notifications</h3>
      <div class="header-actions">
        <BaseButton 
          v-if="notificationsStore.unreadCount > 0"
          @click="markAllAsRead"
          variant="ghost"
          size="small"
          :loading="markingAllAsRead"
        >
          Tout marquer comme lu
        </BaseButton>
        <BaseButton 
          @click="$emit('close')"
          variant="ghost"
          size="small"
        >
          <FontAwesomeIcon icon="fa-solid fa-times" />
        </BaseButton>
      </div>
    </div>

    <div class="notifications-content">
      <!-- Loading State -->
      <div v-if="notificationsStore.loading" class="loading-state">
        <LoadingSpinner size="small" />
        <span>Chargement des notifications...</span>
      </div>

      <!-- Error State -->
      <div v-else-if="notificationsStore.error" class="error-state">
        <FontAwesomeIcon icon="fa-solid fa-triangle-exclamation" />
        <p>Erreur de chargement</p>
        <BaseButton @click="refreshNotifications" variant="outline" size="small">
          Réessayer
        </BaseButton>
      </div>

      <!-- Empty State -->
      <div v-else-if="notifications.length === 0" class="empty-state">
        <FontAwesomeIcon icon="fa-solid fa-bell-slash" />
        <p>Aucune notification</p>
        <span>Vous serez notifié des nouvelles activités</span>
      </div>

      <!-- Notifications List -->
      <div v-else class="notifications-list">
        <div 
          v-for="notification in notifications" 
          :key="notification.id"
          class="notification-item"
          :class="{ unread: !notification.read, clickable: notification.action_url }"
          @click="handleNotificationClick(notification)"
        >
          <div class="notification-icon">
            <FontAwesomeIcon :icon="getNotificationIcon(notification.type)" />
          </div>
          
          <div class="notification-content">
            <p class="notification-message">{{ notification.message }}</p>
            <div class="notification-meta">
              <span class="notification-time">{{ formatTime(notification.created_at) }}</span>
              <span 
                v-if="notification.priority === 'high'" 
                class="notification-priority"
              >
                Important
              </span>
            </div>
          </div>

          <div class="notification-actions">
            <BaseButton 
              v-if="!notification.read"
              @click.stop="markAsRead(notification.id)"
              variant="ghost"
              size="small"
              class="mark-read-btn"
            >
              <FontAwesomeIcon icon="fa-solid fa-check" />
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <div class="notifications-footer">
      <router-link 
        to="/notifications" 
        class="view-all-link"
        @click="$emit('close')"
      >
        Voir toutes les notifications
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useNotificationsStore } from '@/stores/notifications'
import { useNotifications } from '@/composables/useNotifications'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const props = defineProps({
  maxNotifications: {
    type: Number,
    default: 10
  }
})

defineEmits(['close'])

const router = useRouter()
const notificationsStore = useNotificationsStore()
const { showSuccess, showError } = useNotifications()

const markingAllAsRead = ref(false)

// Computed properties
const notifications = computed(() => {
  return notificationsStore.notifications.slice(0, props.maxNotifications)
})

// Methods
const refreshNotifications = async () => {
  await notificationsStore.fetchNotifications()
}

const markAsRead = async (notificationId) => {
  try {
    await notificationsStore.markAsRead(notificationId)
    showSuccess('Notification marquée comme lue')
  } catch (error) {
    showError('Erreur lors du marquage de la notification')
  }
}

const markAllAsRead = async () => {
  markingAllAsRead.value = true
  try {
    await notificationsStore.markAllAsRead()
    showSuccess('Toutes les notifications marquées comme lues')
  } catch (error) {
    showError('Erreur lors du marquage des notifications')
  } finally {
    markingAllAsRead.value = false
  }
}

const handleNotificationClick = (notification) => {
  // Mark as read when clicked
  if (!notification.read) {
    markAsRead(notification.id)
  }

  // Navigate to action URL if provided
  if (notification.action_url) {
    router.push(notification.action_url)
    emit('close')
  }
}

const handleClickOutside = () => {
  emit('close')
}

const getNotificationIcon = (type) => {
  const icons = {
    application: 'fa-solid fa-file-lines',
    offer: 'fa-solid fa-briefcase-medical',
    evaluation: 'fa-solid fa-clipboard-check',
    message: 'fa-solid fa-envelope',
    system: 'fa-solid fa-info-circle',
    warning: 'fa-solid fa-exclamation-triangle',
    success: 'fa-solid fa-check-circle',
    info: 'fa-solid fa-info-circle'
  }
  return icons[type] || 'fa-solid fa-bell'
}

const formatTime = (timestamp) => {
  if (!timestamp) return ''
  
  const now = new Date()
  const notificationDate = new Date(timestamp)
  const diffInMs = now - notificationDate
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60))
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

  if (diffInMinutes < 1) return 'À l\'instant'
  if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`
  if (diffInHours < 24) return `Il y a ${diffInHours} h`
  if (diffInDays < 7) return `Il y a ${diffInDays} j`
  
  return notificationDate.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short'
  })
}

// Lifecycle
onMounted(() => {
  if (notificationsStore.notifications.length === 0) {
    refreshNotifications()
  }
})
</script>

<style lang="scss" scoped>

@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.app-header {
  background: $white;
  // بدلاً من lighten($error-color, 45%) استخدم:
  background: $error-color-lightened;
}

.notifications-panel {
  position: absolute;
  top: 100%;
  right: 0;
  width: 400px;
  max-height: 500px;
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  box-shadow: $shadow-xl;
  z-index: $z-index-dropdown;
  display: flex;
  flex-direction: column;
  margin-top: $spacing-2;

  @media (max-width: $breakpoint-sm) {
    width: 320px;
    right: -50px;
  }
}

.notifications-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-4;
  border-bottom: 1px solid $border-light;

  h3 {
    margin: 0;
    font-size: $text-lg;
    font-weight: $font-weight-semibold;
    color: $text-color;
  }

  .header-actions {
    display: flex;
    gap: $spacing-2;
    align-items: center;
  }
}

.notifications-content {
  flex: 1;
  overflow-y: auto;
  max-height: 400px;
}

.loading-state {
  display: flex;
  align-items: center;
  gap: $spacing-3;
  padding: $spacing-6;
  color: $text-muted;
  justify-content: center;
}

.error-state {
  text-align: center;
  padding: $spacing-6;
  color: $error-color;

  svg {
    font-size: $text-2xl;
    margin-bottom: $spacing-2;
  }

  p {
    margin: 0 0 $spacing-3 0;
    font-weight: $font-weight-medium;
  }
}

.empty-state {
  text-align: center;
  padding: $spacing-8 $spacing-6;
  color: $text-muted;

  svg {
    font-size: $text-3xl;
    margin-bottom: $spacing-3;
    opacity: 0.5;
  }

  p {
    margin: 0 0 $spacing-2 0;
    font-weight: $font-weight-medium;
    color: $text-color;
  }

  span {
    font-size: $text-sm;
  }
}

.notifications-list {
  padding: $spacing-2;
}

.notification-item {
  display: flex;
  gap: $spacing-3;
  padding: $spacing-3;
  border-radius: $border-radius-md;
  transition: background-color $transition-base;
  position: relative;

  &.unread {
    background: $primary-lightest;
    
    &::before {
      content: '';
      position: absolute;
      left: $spacing-2;
      top: 50%;
      transform: translateY(-50%);
      width: 6px;
      height: 6px;
      background: $primary-color;
      border-radius: 50%;
    }
  }

  &.clickable {
    cursor: pointer;

    &:hover {
      background: $gray-50;
    }
  }

  &:not(:last-child) {
    border-bottom: 1px solid $border-light;
  }
}

.notification-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: $border-radius-md;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $gray-100;
  color: $text-muted;

  .notification-item.unread & {
    background: $primary-lighter;
    color: $primary-color;
  }

  svg {
    font-size: $text-sm;
  }
}

.notification-content {
  flex: 1;
  min-width: 0;

  .notification-message {
    margin: 0 0 $spacing-1 0;
    font-size: $text-sm;
    line-height: $leading-snug;
    color: $text-color;
    word-wrap: break-word;
  }

  .notification-meta {
    display: flex;
    gap: $spacing-3;
    align-items: center;

    .notification-time {
      font-size: $text-xs;
      color: $text-muted;
    }

    .notification-priority {
      font-size: $text-xs;
      color: $error-color;
      font-weight: $font-weight-medium;
      padding: 1px $spacing-2;
      background: lighten($error-color, 45%);
      border-radius: $border-radius-full;
    }
  }
}

.notification-actions {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity $transition-base;

  .notification-item:hover & {
    opacity: 1;
  }

  .mark-read-btn {
    color: $text-muted;

    &:hover {
      color: $success-color;
      background: lighten($success-color, 45%);
    }
  }
}

.notifications-footer {
  padding: $spacing-3 $spacing-4;
  border-top: 1px solid $border-light;
  text-align: center;

  .view-all-link {
    color: $primary-color;
    text-decoration: none;
    font-size: $text-sm;
    font-weight: $font-weight-medium;
    transition: color $transition-base;

    &:hover {
      color: $primary-dark;
      text-decoration: underline;
    }
  }
}

// Animation for new notifications
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.notification-item {
  animation: slideIn 0.2s ease-out;
}

// Responsive design
@media (max-width: $breakpoint-sm) {
  .notifications-panel {
    width: 90vw;
    max-width: 320px;
    right: -20px;
  }

  .notification-item {
    padding: $spacing-3 $spacing-2;
  }

  .notification-content {
    .notification-meta {
      flex-direction: column;
      align-items: flex-start;
      gap: $spacing-1;
    }
  }
}

// Dark mode support (optional)
@media (prefers-color-scheme: dark) {
  .notifications-panel {
    background: $gray-900;
    border-color: $gray-700;
    color: $white;
  }

  .notifications-header {
    border-bottom-color: $gray-700;

    h3 {
      color: $white;
    }
  }

  .notification-item {
    &.unread {
      background: rgba($primary-color, 0.1);
    }

    &.clickable:hover {
      background: $gray-800;
    }

    &:not(:last-child) {
      border-bottom-color: $gray-700;
    }
  }

  .notification-content {
    .notification-message {
      color: $gray-200;
    }
  }

  .notifications-footer {
    border-top-color: $gray-700;
  }
}
</style>