 
<template>
  <aside 
    :class="sidebarClasses"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <div class="sidebar-header">
      <router-link to="/dashboard" class="sidebar-logo">
        <FontAwesomeIcon icon="fa-solid fa-stethoscope" />
        <span v-if="!isCollapsed" class="logo-text">
          StagesMédicaux
        </span>
      </router-link>
      
      <button class="sidebar-toggle" @click="toggleSidebar">
        <FontAwesomeIcon 
          :icon="isCollapsed ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left'" 
        />
      </button>
    </div>
    
    <nav class="sidebar-nav">
      <div class="nav-section">
        <div class="nav-section-title" v-if="!isCollapsed">
          Navigation
        </div>
        
        <ul class="nav-menu">
          <li 
            v-for="item in navItems" 
            :key="item.to"
            class="nav-item"
          >
            <router-link 
              :to="item.to"
              :class="navItemClasses(item)"
              @click="handleNavClick"
            >
              <FontAwesomeIcon :icon="item.icon" class="nav-icon" />
              <span class="nav-label">{{ item.label }}</span>
              
              <span 
                v-if="item.badge && !isCollapsed" 
                class="nav-badge"
              >
                {{ item.badge }}
              </span>
            </router-link>
          </li>
        </ul>
      </div>
      
      <div class="nav-section" v-if="quickActions.length > 0 && !isCollapsed">
        <div class="nav-section-title">
          Actions Rapides
        </div>
        
        <ul class="nav-menu">
          <li 
            v-for="action in quickActions" 
            :key="action.label"
            class="nav-item"
          >
            <button 
              :class="navActionClasses"
              @click="action.handler"
            >
              <FontAwesomeIcon :icon="action.icon" class="nav-icon" />
              <span class="nav-label">{{ action.label }}</span>
            </button>
          </li>
        </ul>
      </div>
    </nav>
    
    <div class="sidebar-footer">
      <div class="user-info" v-if="!isCollapsed">
        <div class="user-avatar">
          <FontAwesomeIcon :icon="userIcon" />
        </div>
        <div class="user-details">
          <div class="user-name">{{ userName }}</div>
          <div class="user-role">{{ userRoleLabel }}</div>
        </div>
      </div>
      
      <BaseButton 
        variant="outline" 
        size="small"
        :block="true"
        @click="handleLogout"
        :class="{ 'justify-center': isCollapsed }"
      >
        <FontAwesomeIcon icon="fa-solid fa-sign-out-alt" />
        <span v-if="!isCollapsed">Déconnexion</span>
      </BaseButton>
    </div>
  </aside>
  
  <div 
    v-if="isMobileOpen" 
    class="sidebar-overlay"
    @click="$emit('update:mobileOpen', false)"
  ></div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import BaseButton from '@/components/ui/BaseButton.vue'
import { USER_ROLES, ROLE_LABELS } from '@/utils/constants/roles'

const props = defineProps({
  collapsed: {
    type: Boolean,
    default: false
  },
  mobileOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:collapsed', 'update:mobileOpen'])

const authStore = useAuthStore()
const notificationsStore = useNotificationsStore()
const router = useRouter()
const route = useRoute()

const isCollapsed = ref(props.collapsed)
const isHovered = ref(false)
const isMobileOpen = ref(props.mobileOpen)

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

const sidebarClasses = computed(() => [
  'app-sidebar',
  {
    'app-sidebar--collapsed': isCollapsed.value && !isHovered.value,
    'app-sidebar--mobile-open': isMobileOpen.value
  }
])

const navItemClasses = (item) => [
  'nav-link',
  {
    'nav-link--active': route.path.startsWith(item.to),
    'nav-link--collapsed': isCollapsed.value && !isHovered.value
  }
]

const navActionClasses = [
  'nav-link',
  'nav-link--action',
  {
    'nav-link--collapsed': isCollapsed.value && !isHovered.value
  }
]

const navItems = computed(() => {
  const baseItems = [
    { 
      to: '/dashboard', 
      label: 'Tableau de bord', 
      icon: 'fa-solid fa-chart-line',
      badge: null
    }
  ]
  
  let roleItems = []
  
  switch (userRole.value) {
    case USER_ROLES.STUDENT:
      roleItems = [
        { 
          to: '/student/offers', 
          label: 'Offres de stage', 
          icon: 'fa-solid fa-briefcase-medical',
          badge: null
        },
        { 
          to: '/student/applications', 
          label: 'Mes candidatures', 
          icon: 'fa-solid fa-paper-plane',
          badge: null
        },
        { 
          to: '/student/schedule', 
          label: 'Mon planning', 
          icon: 'fa-solid fa-calendar-alt',
          badge: null
        },
        { 
          to: '/student/evaluations', 
          label: 'Mes évaluations', 
          icon: 'fa-solid fa-clipboard-check',
          badge: null
        }
      ]
      break
      
    case USER_ROLES.SUPERVISOR:
    case USER_ROLES.HOSPITAL_ADMIN:
      roleItems = [
        { 
          to: '/hospital/offers', 
          label: 'Offres de stage', 
          icon: 'fa-solid fa-briefcase-medical',
          badge: null
        },
        { 
          to: '/hospital/applications', 
          label: 'Candidatures', 
          icon: 'fa-solid fa-users',
          badge: null
        },
        { 
          to: '/hospital/planning', 
          label: 'Planning', 
          icon: 'fa-solid fa-calendar-alt',
          badge: null
        },
        { 
          to: '/hospital/evaluations', 
          label: 'Évaluations', 
          icon: 'fa-solid fa-clipboard-check',
          badge: null
        }
      ]
      break
      
    case USER_ROLES.FACULTY_ADMIN:
    case USER_ROLES.SUPER_ADMIN:
      roleItems = [
        { 
          to: '/admin/users', 
          label: 'Utilisateurs', 
          icon: 'fa-solid fa-users',
          badge: null
        },
        { 
          to: '/admin/offers', 
          label: 'Validation offres', 
          icon: 'fa-solid fa-check-circle',
          badge: null
        },
        { 
          to: '/admin/assignments', 
          label: 'Affectations', 
          icon: 'fa-solid fa-tasks',
          badge: null
        },
        { 
          to: '/admin/reports', 
          label: 'Reporting', 
          icon: 'fa-solid fa-chart-bar',
          badge: null
        }
      ]
      break
  }
  
  return [...baseItems, ...roleItems]
})

const quickActions = computed(() => {
  const actions = []
  
  switch (userRole.value) {
    case USER_ROLES.STUDENT:
      actions.push(
        {
          label: 'Nouvelle candidature',
          icon: 'fa-solid fa-plus',
          handler: () => router.push('/student/applications/new')
        }
      )
      break
      
    case USER_ROLES.HOSPITAL_ADMIN:
      actions.push(
        {
          label: 'Nouvelle offre',
          icon: 'fa-solid fa-plus',
          handler: () => router.push('/hospital/offers/new')
        }
      )
      break
      
    case USER_ROLES.FACULTY_ADMIN:
      actions.push(
        {
          label: 'Lancer affectation',
          icon: 'fa-solid fa-cogs',
          handler: () => router.push('/admin/assignments/auto')
        }
      )
      break
  }
  
  return actions
})

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value
  emit('update:collapsed', isCollapsed.value)
}

const handleNavClick = () => {
  if (isMobileOpen.value) {
    emit('update:mobileOpen', false)
  }
}

const handleLogout = async () => {
  try {
    await authStore.logout()
    router.push('/login')
  } catch (error) {
    console.error('Logout error:', error)
  }
}

watch(() => props.collapsed, (newVal) => {
  isCollapsed.value = newVal
})

watch(() => props.mobileOpen, (newVal) => {
  isMobileOpen.value = newVal
})
</script>

<style lang="scss" scoped>
.app-sidebar {
  background: var(--white);
  box-shadow: var(--shadow-md);
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  width: 250px;
  z-index: var(--z-fixed);
  display: flex;
  flex-direction: column;
  transition: width var(--transition-base), transform var(--transition-base);
  
  &--collapsed {
    width: 60px;
    
    .logo-text,
    .nav-label,
    .nav-badge,
    .nav-section-title,
    .user-details {
      opacity: 0;
      visibility: hidden;
    }
  }
  
  &--mobile-open {
    transform: translateX(0);
  }
  
  @media (max-width: 768px) {
    transform: translateX(-100%);
    width: 280px;
    
    &--mobile-open {
      transform: translateX(0);
    }
  }
}

.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: calc(var(--z-fixed) - 1);
  display: none;
  
  @media (max-width: 768px) {
    display: block;
  }
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--medical);
  text-decoration: none;
  
  &:hover {
    text-decoration: none;
    color: var(--medical-dark);
  }
}

.logo-text {
  transition: opacity var(--transition-base);
}

.sidebar-toggle {
  background: none;
  border: none;
  color: var(--text-light);
  cursor: pointer;
  padding: var(--spacing-xs);
  border-radius: var(--border-radius);
  transition: background-color var(--transition-base);
  
  &:hover {
    background: var(--gray-100);
  }
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-md) 0;
}

.nav-section {
  margin-bottom: var(--spacing-lg);
}

.nav-section-title {
  padding: 0 var(--spacing-lg) var(--spacing-sm);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--text-light);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: opacity var(--transition-base);
}

.nav-menu {
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-item {
  margin: 0;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md) var(--spacing-lg);
  color: var(--text);
  text-decoration: none;
  transition: all var(--transition-base);
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  position: relative;
  
  &:hover {
    background: var(--gray-100);
    color: var(--medical);
    text-decoration: none;
  }
  
  &--active {
    background: var(--medical);
    color: var(--white);
    
    &:hover {
      background: var(--medical-dark);
      color: var(--white);
    }
  }
  
  &--collapsed {
    justify-content: center;
    padding: var(--spacing-md);
  }
  
  &--action {
    color: var(--medical);
    
    &:hover {
      background: rgba(var(--medical), 0.1);
    }
  }
}

.nav-icon {
  font-size: var(--font-size-lg);
  width: 20px;
  text-align: center;
  flex-shrink: 0;
}

.nav-label {
  flex: 1;
  transition: opacity var(--transition-base);
}

.nav-badge {
  background: var(--danger);
  color: var(--white);
  border-radius: 10px;
  padding: 2px 6px;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  transition: opacity var(--transition-base);
}

.sidebar-footer {
  padding: var(--spacing-lg);
  border-top: 1px solid var(--border);
  flex-shrink: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  transition: opacity var(--transition-base);
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--medical);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--white);
  font-size: var(--font-size-lg);
  flex-shrink: 0;
}

.user-details {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-weight: var(--font-weight-semibold);
  color: var(--text);
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: var(--font-size-sm);
  color: var(--text-light);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>