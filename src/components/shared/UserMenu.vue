<template>
  <div class="user-menu" v-click-outside="handleClickOutside">
    <div class="user-info-section">
      <div class="user-avatar-large">
        <FontAwesomeIcon :icon="userIcon" />
      </div>
      <div class="user-details">
        <p class="user-name">{{ userName }}</p>
        <p class="user-email">{{ userEmail }}</p>
        <p class="user-role">{{ userRoleLabel }}</p>
        <p v-if="userStudentNumber" class="user-student-number">
          N°: {{ userStudentNumber }}
        </p>
      </div>
    </div>

    <div class="menu-divider"></div>

    <nav class="menu-navigation">
      <router-link 
        v-for="item in menuItems" 
        :key="item.to"
        :to="item.to"
        class="menu-item"
        @click="handleMenuItemClick"
      >
        <FontAwesomeIcon :icon="item.icon" class="menu-item-icon" />
        <span class="menu-item-label">{{ item.label }}</span>
        <span v-if="item.badge" class="menu-item-badge">
          {{ item.badge }}
        </span>
      </router-link>
    </nav>

    <div class="menu-divider"></div>

    <div class="menu-actions">
      <BaseButton 
        @click="handleLogout"
        variant="ghost"
        class="logout-button"
        block
      >
        <FontAwesomeIcon icon="fa-solid fa-right-from-bracket" />
        <span>Déconnexion</span>
      </BaseButton>
    </div>

    <div class="menu-footer">
      <p class="app-version">v{{ appVersion }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { useApplicationsStore } from '@/stores/applications'
import { USER_ROLES, ROLE_LABELS } from '@/utils/constants/roles'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
  position: {
    type: String,
    default: 'right', // 'right' or 'left'
    validator: (value) => ['right', 'left'].includes(value)
  }
})

const emit = defineEmits(['close'])

const router = useRouter()
const authStore = useAuthStore()
const notificationsStore = useNotificationsStore()
const applicationsStore = useApplicationsStore()

const appVersion = ref('1.0.0')

// Computed properties
const user = computed(() => authStore.user)
const userName = computed(() => {
  if (user.value?.first_name && user.value?.last_name) {
    return `${user.value.first_name} ${user.value.last_name}`
  }
  if (user.value?.firstName && user.value?.lastName) {
    return `${user.value.firstName} ${user.value.lastName}`
  }
  return user.value?.email || 'Utilisateur'
})
const userEmail = computed(() => user.value?.email || '')
const userRole = computed(() => authStore.userRole)
const userRoleLabel = computed(() => ROLE_LABELS[userRole.value] || 'Utilisateur')
const userStudentNumber = computed(() => user.value?.student_number || user.value?.studentNumber || '')

const userIcon = computed(() => {
  const icons = {
    [USER_ROLES.STUDENT]: 'fa-solid fa-user-graduate',
    [USER_ROLES.SUPERVISOR]: 'fa-solid fa-user-md',
    [USER_ROLES.HOSPITAL_ADMIN]: 'fa-solid fa-hospital-user',
    [USER_ROLES.FACULTY_ADMIN]: 'fa-solid fa-user-tie',
    [USER_ROLES.SUPER_ADMIN]: 'fa-solid fa-user-shield'
  }
  return icons[userRole.value] || 'fa-solid fa-user'
})

const menuItems = computed(() => {
  const baseItems = [
    { 
      to: '/profile', 
      label: 'Mon profil', 
      icon: 'fa-solid fa-user',
      badge: null
    },
    { 
      to: '/settings', 
      label: 'Paramètres', 
      icon: 'fa-solid fa-cog',
      badge: null
    }
  ]

  // Role-specific items
  const roleSpecificItems = []
  
  if (userRole.value === USER_ROLES.STUDENT) {
    roleSpecificItems.push(
      { 
        to: '/student/documents', 
        label: 'Mes documents', 
        icon: 'fa-solid fa-folder',
        badge: null
      },
      { 
        to: '/student/internships', 
        label: 'Mes stages', 
        icon: 'fa-solid fa-hospital',
        badge: null
      }
    )
  } else if ([USER_ROLES.SUPERVISOR, USER_ROLES.HOSPITAL_ADMIN].includes(userRole.value)) {
    roleSpecificItems.push(
      { 
        to: '/hospital/interns', 
        label: 'Stagiaires', 
        icon: 'fa-solid fa-users',
        badge: null
      },
      { 
        to: '/hospital/planning', 
        label: 'Planning', 
        icon: 'fa-solid fa-calendar',
        badge: null
      }
    )
  } else if ([USER_ROLES.FACULTY_ADMIN, USER_ROLES.SUPER_ADMIN].includes(userRole.value)) {
    roleSpecificItems.push(
      { 
        to: '/admin/dashboard', 
        label: 'Administration', 
        icon: 'fa-solid fa-shield',
        badge: null
      },
      { 
        to: '/admin/reports', 
        label: 'Rapports', 
        icon: 'fa-solid fa-chart-bar',
        badge: null
      }
    )
  }

  // Common items for all roles
  const commonItems = [
    { 
      to: '/notifications', 
      label: 'Notifications', 
      icon: 'fa-solid fa-bell',
      badge: notificationsStore.unreadCount > 0 ? notificationsStore.unreadCount : null
    },
    { 
      to: '/help', 
      label: 'Aide & Support', 
      icon: 'fa-solid fa-question-circle',
      badge: null
    }
  ]

  return [...baseItems, ...roleSpecificItems, ...commonItems]
})

// Methods
const handleMenuItemClick = () => {
  emit('close')
}

const handleLogout = async () => {
  try {
    await authStore.logout()
    emit('close')
    router.push('/login')
  } catch (error) {
    console.error('Logout error:', error)
  }
}

const handleClickOutside = () => {
  emit('close')
}

// Lifecycle
onMounted(() => {
  // Fetch initial data if needed
  if (notificationsStore.unreadCount === 0) {
    notificationsStore.fetchUnreadCount()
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
.user-menu {
  position: absolute;
  top: 100%;
  right: 0;
  width: 320px;
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  box-shadow: $shadow-xl;
  z-index: $z-index-dropdown;
  margin-top: $spacing-2;
  animation: slideDown 0.2s ease-out;

  &[data-position="left"] {
    right: auto;
    left: 0;
  }
}

.user-info-section {
  padding: $spacing-5;
  text-align: center;
  border-bottom: 1px solid $border-light;

  .user-avatar-large {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: $primary-color;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto $spacing-3;
    color: $white;
    font-size: $text-xl;
  }

  .user-details {
    .user-name {
      margin: 0 0 $spacing-1;
      font-size: $text-lg;
      font-weight: $font-weight-semibold;
      color: $text-color;
    }

    .user-email {
      margin: 0 0 $spacing-1;
      font-size: $text-sm;
      color: $text-muted;
    }

    .user-role {
      margin: 0 0 $spacing-1;
      font-size: $text-xs;
      color: $primary-color;
      font-weight: $font-weight-medium;
      background: $primary-lightest;
      padding: $spacing-1 $spacing-2;
      border-radius: $border-radius-full;
      display: inline-block;
    }

    .user-student-number {
      margin: 0;
      font-size: $text-xs;
      color: $text-muted;
      font-family: $font-family-mono;
    }
  }
}

.menu-divider {
  height: 1px;
  background: $border-light;
  margin: 0;
}

.menu-navigation {
  padding: $spacing-2 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: $spacing-3;
  padding: $spacing-3 $spacing-4;
  text-decoration: none;
  color: $text-color;
  transition: background-color $transition-base;
  position: relative;

  &:hover {
    background: $gray-50;
    text-decoration: none;
    color: $text-color;
  }

  &.router-link-active {
    background: $primary-lightest;
    color: $primary-color;

    .menu-item-icon {
      color: $primary-color;
    }
  }

  .menu-item-icon {
    width: 16px;
    color: $text-muted;
    flex-shrink: 0;
  }

  .menu-item-label {
    flex: 1;
    font-size: $text-sm;
    font-weight: $font-weight-medium;
  }

  .menu-item-badge {
    background: $error-color;
    color: $white;
    border-radius: $border-radius-full;
    padding: 2px 6px;
    font-size: $text-xs;
    font-weight: $font-weight-semibold;
    min-width: 20px;
    text-align: center;
  }
}

.menu-actions {
  padding: $spacing-3;

  .logout-button {
    color: $error-color;
    justify-content: flex-start;
    gap: $spacing-3;
    padding: $spacing-3;

    &:hover {
      background: lighten($error-color, 45%);
      color: $error-dark;
    }

    svg {
      width: 16px;
    }
  }
}

.menu-footer {
  padding: $spacing-3 $spacing-4;
  border-top: 1px solid $border-light;
  text-align: center;

  .app-version {
    margin: 0;
    font-size: $text-xs;
    color: $text-muted;
    font-family: $font-family-mono;
  }
}

// Animations
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// Responsive design
@media (max-width: $breakpoint-sm) {
  .user-menu {
    width: 280px;
    right: -20px;

    &[data-position="left"] {
      left: -20px;
    }
  }

  .user-info-section {
    padding: $spacing-4;
  }

  .menu-item {
    padding: $spacing-3;
  }
}

// High contrast mode support
@media (prefers-contrast: high) {
  .user-menu {
    border-width: 2px;
  }

  .menu-divider {
    height: 2px;
    background: $gray-700;
  }
}

// Reduced motion support
@media (prefers-reduced-motion: reduce) {
  .user-menu {
    animation: none;
  }
}

// Dark mode support
@media (prefers-color-scheme: dark) {
  .user-menu {
    background: $gray-900;
    border-color: $gray-700;
  }

  .user-info-section {
    border-bottom-color: $gray-700;

    .user-details {
      .user-name {
        color: $white;
      }

      .user-email {
        color: $gray-400;
      }

      .user-role {
        background: rgba($primary-color, 0.2);
        color: $primary-light;
      }

      .user-student-number {
        color: $gray-400;
      }
    }
  }

  .menu-divider {
    background: $gray-700;
  }

  .menu-item {
    color: $gray-200;

    &:hover {
      background: $gray-800;
      color: $white;
    }

    &.router-link-active {
      background: rgba($primary-color, 0.1);
      color: $primary-light;
    }

    .menu-item-icon {
      color: $gray-400;
    }
  }

  .menu-footer {
    border-top-color: $gray-700;

    .app-version {
      color: $gray-500;
    }
  }
}
</style>