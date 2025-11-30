<template>
  <header class="app-header">
    <div class="container">
      <div class="header-top">
        <div class="header-left">
          <button 
            v-if="showMobileMenu" 
            class="mobile-menu-toggle"
            @click="$emit('toggle-sidebar')"
          >
            <FontAwesomeIcon icon="fa-solid fa-bars" />
          </button>
          
          <router-link to="/dashboard" class="logo">
            <FontAwesomeIcon icon="fa-solid fa-stethoscope" />
            <span>StagesMédicaux</span>
          </router-link>
        </div>
        
        <div class="header-right">
          <div class="user-info">
            <div class="user-role">
              {{ userRoleLabel }}
            </div>
            
            <div class="notifications-wrapper">
              <BaseButton 
                variant="outline" 
                size="small"
                @click="toggleNotifications"
              >
                <FontAwesomeIcon icon="fa-solid fa-bell" />
                <span 
                  v-if="unreadCount > 0" 
                  class="notification-badge"
                >
                  {{ unreadCount }}
                </span>
              </BaseButton>
              
              <NotificationsPanel 
                v-if="showNotifications"
                @close="showNotifications = false"
              />
            </div>
            
            <div class="user-menu">
              <BaseButton 
                variant="outline" 
                size="small"
                @click="toggleUserMenu"
              >
                <div class="user-avatar">
                  <FontAwesomeIcon :icon="userIcon" />
                </div>
                <span class="user-name">{{ userName }}</span>
                <FontAwesomeIcon 
                  icon="fa-solid fa-chevron-down" 
                  class="user-menu-arrow"
                />
              </BaseButton>
              
              <UserMenu 
                v-if="showUserMenu"
                @close="showUserMenu = false"
              />
            </div>
          </div>
        </div>
      </div>
      
      <nav class="header-nav" v-if="showNav">
        <ul class="nav-links">
          <li 
            v-for="item in navItems" 
            :key="item.to"
          >
            <router-link 
              :to="item.to"
              :class="{ active: $route.path.startsWith(item.to) }"
            >
              <FontAwesomeIcon v-if="item.icon" :icon="item.icon" />
              {{ item.label }}
            </router-link>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import BaseButton from '@/components/ui/BaseButton.vue'
import NotificationsPanel from '@/components/shared/NotificationsPanel.vue'
import UserMenu from '@/components/shared/UserMenu.vue'
import { USER_ROLES, ROLE_LABELS } from '@/utils/constants/roles'

const props = defineProps({
  showNav: {
    type: Boolean,
    default: true
  },
  showMobileMenu: {
    type: Boolean,
    default: false
  }
})

defineEmits(['toggle-sidebar'])

const authStore = useAuthStore()
const notificationsStore = useNotificationsStore()
const route = useRoute()

const showNotifications = ref(false)
const showUserMenu = ref(false)

const user = computed(() => authStore.user)
const userName = computed(() => authStore.userName)
const userRole = computed(() => authStore.userRole)
const userRoleLabel = computed(() => ROLE_LABELS[userRole.value] || 'Utilisateur')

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

const unreadCount = computed(() => notificationsStore.unreadCount)

const navItems = computed(() => {
  const baseItems = [
    { to: '/dashboard', label: 'Tableau de bord', icon: 'fa-solid fa-chart-line' }
  ]
  
  switch (userRole.value) {
    case USER_ROLES.STUDENT:
      return [
        ...baseItems,
        { to: '/student/offers', label: 'Offres de stage', icon: 'fa-solid fa-briefcase-medical' },
        { to: '/student/applications', label: 'Mes candidatures', icon: 'fa-solid fa-paper-plane' },
        { to: '/student/schedule', label: 'Mon planning', icon: 'fa-solid fa-calendar-alt' },
        { to: '/student/evaluations', label: 'Mes évaluations', icon: 'fa-solid fa-clipboard-check' }
      ]
      
    case USER_ROLES.SUPERVISOR:
    case USER_ROLES.HOSPITAL_ADMIN:
      return [
        ...baseItems,
        { to: '/hospital/offers', label: 'Offres de stage', icon: 'fa-solid fa-briefcase-medical' },
        { to: '/hospital/applications', label: 'Candidatures', icon: 'fa-solid fa-users' },
        { to: '/hospital/planning', label: 'Planning', icon: 'fa-solid fa-calendar-alt' },
        { to: '/hospital/evaluations', label: 'Évaluations', icon: 'fa-solid fa-clipboard-check' }
      ]
      
    case USER_ROLES.FACULTY_ADMIN:
    case USER_ROLES.SUPER_ADMIN:
      return [
        ...baseItems,
        { to: '/admin/users', label: 'Utilisateurs', icon: 'fa-solid fa-users' },
        { to: '/admin/offers', label: 'Validation offres', icon: 'fa-solid fa-check-circle' },
        { to: '/admin/assignments', label: 'Affectations', icon: 'fa-solid fa-tasks' },
        { to: '/admin/reports', label: 'Reporting', icon: 'fa-solid fa-chart-bar' }
      ]
      
    default:
      return baseItems
  }
})

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  showUserMenu.value = false
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
  showNotifications.value = false
}

const closeAllMenus = () => {
  showNotifications.value = false
  showUserMenu.value = false
}

const handleClickOutside = (event) => {
  if (!event.target.closest('.notifications-wrapper') && !event.target.closest('.user-menu')) {
    closeAllMenus()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  notificationsStore.fetchUnreadCount()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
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
.app-header {
  background: $white;
  box-shadow: $shadow-md;
  position: sticky;
  top: 0;
  z-index: $z-index-sticky;
  
  .container {
    padding: 0 $spacing-6;
    max-width: $page-max-width;
    margin: 0 auto;
  }
}

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-4 0;
  
  @media (max-width: $breakpoint-md) {
    padding: $spacing-3 0;
  }
}

.header-left {
  display: flex;
  align-items: center;
  gap: $spacing-4;
}

.mobile-menu-toggle {
  background: none;
  border: none;
  font-size: $text-lg;
  color: $primary-color;
  cursor: pointer;
  padding: $spacing-2;
  border-radius: $border-radius-md;
  display: none;
  
  @media (max-width: $breakpoint-md) {
    display: block;
  }
  
  &:hover {
    background: $gray-100;
  }
}

.logo {
  display: flex;
  align-items: center;
  gap: $spacing-3;
  font-size: $text-xl;
  font-weight: $font-weight-bold;
  color: $primary-color;
  text-decoration: none;
  
  &:hover {
    text-decoration: none;
    color: $primary-dark;
  }
}

.header-right {
  .user-info {
    display: flex;
    align-items: center;
    gap: $spacing-4;
    
    @media (max-width: $breakpoint-md) {
      gap: $spacing-3;
    }
  }
}

.user-role {
  background: $primary-color;
  color: $white;
  padding: $spacing-1 $spacing-2;
  border-radius: $border-radius-full;
  font-size: $text-xs;
  font-weight: $font-weight-semibold;
  
  @media (max-width: $breakpoint-md) {
    display: none;
  }
}

.notifications-wrapper {
  position: relative;
}

.notification-badge {
  background: $error-color;
  color: $white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $text-xs;
  position: absolute;
  top: -4px;
  right: -4px;
}

.user-menu {
  position: relative;
}

.user-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: $primary-color;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $white;
  font-size: $text-sm;
}

.user-name {
  @media (max-width: $breakpoint-md) {
    display: none;
  }
}

.user-menu-arrow {
  font-size: $text-sm;
  transition: transform $transition-base;
  
  .base-button[aria-expanded="true"] & {
    transform: rotate(180deg);
  }
}

.header-nav {
  background: $primary-color;
  
  .nav-links {
    display: flex;
    list-style: none;
    margin: 0;
    padding: 0;
    
    @media (max-width: $breakpoint-md) {
      flex-wrap: wrap;
    }
    
    li {
      margin: 0;
      
      a {
        display: flex;
        align-items: center;
        gap: $spacing-3;
        padding: $spacing-3 $spacing-5;
        color: $white;
        font-weight: $font-weight-medium;
        transition: background $transition-base;
        cursor: pointer;
        text-decoration: none;
        white-space: nowrap;
        
        &:hover, &.active {
          background: $primary-dark;
          text-decoration: none;
        }
        
        @media (max-width: $breakpoint-md) {
          padding: $spacing-2 $spacing-4;
          font-size: $text-sm;
        }
      }
    }
  }
}
</style>