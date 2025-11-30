<template>
  <div class="student-layout">
    <!-- Header -->
    <AppHeader>
      <template #header-left>
        <div class="header-brand">
          <RouterLink to="/student/dashboard" class="brand-link">
            <div class="brand-logo">
              <FontAwesomeIcon icon="fa-solid fa-user-doctor" />
            </div>
            <span class="brand-text">Medical Stages</span>
          </RouterLink>
        </div>
      </template>

      <template #header-center>
        <nav class="main-nav">
          <RouterLink 
            to="/student/dashboard" 
            class="nav-link"
            :class="{ active: $route.path === '/student/dashboard' }"
          >
            <FontAwesomeIcon icon="fa-solid fa-gauge" />
            Tableau de bord
          </RouterLink>
          <RouterLink 
            to="/student/offers" 
            class="nav-link"
            :class="{ active: $route.path.startsWith('/student/offers') }"
          >
            <FontAwesomeIcon icon="fa-solid fa-briefcase" />
            Offres de stage
          </RouterLink>
          <RouterLink 
            to="/student/applications" 
            class="nav-link"
            :class="{ active: $route.path.startsWith('/student/applications') }"
          >
            <FontAwesomeIcon icon="fa-solid fa-file-lines" />
            Mes candidatures
            <span v-if="applicationsStore.pendingApplicationsCount > 0" class="nav-badge">
              {{ applicationsStore.pendingApplicationsCount }}
            </span>
          </RouterLink>
          <RouterLink 
            to="/student/schedule" 
            class="nav-link"
            :class="{ active: $route.path.startsWith('/student/schedule') }"
          >
            <FontAwesomeIcon icon="fa-solid fa-calendar" />
            Emploi du temps
          </RouterLink>
        </nav>
      </template>

      <template #header-right>
        <div class="header-actions">
          <!-- Notifications -->
          <div class="notification-wrapper">
            <BaseButton 
              variant="ghost" 
              size="small"
              @click="toggleNotifications"
              class="notification-btn"
            >
              <FontAwesomeIcon icon="fa-solid fa-bell" />
              <span v-if="notificationsStore.unreadCount > 0" class="notification-badge">
                {{ notificationsStore.unreadCount }}
              </span>
            </BaseButton>
          </div>

          <!-- User Menu -->
          <div class="user-menu-wrapper">
            <BaseButton 
              variant="ghost" 
              size="small"
              @click="toggleUserMenu"
              class="user-menu-btn"
            >
              <div class="user-avatar">
                <FontAwesomeIcon icon="fa-solid fa-user-graduate" />
              </div>
              <span class="user-name">{{ authStore.user?.first_name || authStore.user?.firstName }}</span>
              <FontAwesomeIcon 
                icon="fa-solid fa-chevron-down" 
                class="chevron"
                :class="{ rotated: showUserMenu }"
              />
            </BaseButton>

            <div v-if="showUserMenu" class="user-dropdown">
              <div class="user-info">
                <div class="user-avatar-large">
                  <FontAwesomeIcon icon="fa-solid fa-user-graduate" />
                </div>
                <div class="user-details">
                  <p class="user-fullname">
                    {{ authStore.user?.first_name || authStore.user?.firstName }} 
                    {{ authStore.user?.last_name || authStore.user?.lastName }}
                  </p>
                  <p class="user-email">{{ authStore.user?.email }}</p>
                  <p class="user-id">N°: {{ authStore.user?.student_number || authStore.user?.id }}</p>
                </div>
              </div>
              
              <div class="dropdown-divider"></div>
              
              <RouterLink 
                to="/student/profile" 
                class="dropdown-item"
                @click="showUserMenu = false"
              >
                <FontAwesomeIcon icon="fa-solid fa-user" />
                Mon profil
              </RouterLink>
              
              <RouterLink 
                to="/student/documents" 
                class="dropdown-item"
                @click="showUserMenu = false"
              >
                <FontAwesomeIcon icon="fa-solid fa-file" />
                Mes documents
              </RouterLink>

              <div class="dropdown-divider"></div>

              <button class="dropdown-item logout-btn" @click="handleLogout">
                <FontAwesomeIcon icon="fa-solid fa-right-from-bracket" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </template>
    </AppHeader>

    <!-- Main Content -->
    <main class="main-content">
      <div class="content-wrapper">
        <!-- Sidebar -->
        <AppSidebar class="desktop-sidebar">
          <template #sidebar-header>
            <div class="sidebar-user">
              <div class="sidebar-avatar">
                <FontAwesomeIcon icon="fa-solid fa-user-graduate" />
              </div>
              <div class="sidebar-user-info">
                <p class="sidebar-username">
                  {{ authStore.user?.first_name || authStore.user?.firstName }} 
                  {{ authStore.user?.last_name || authStore.user?.lastName }}
                </p>
                <p class="sidebar-userrole">Étudiant en Médecine</p>
                <p class="sidebar-userid">
                  N° {{ authStore.user?.student_number || authStore.user?.id }}
                </p>
              </div>
            </div>
          </template>

          <nav class="sidebar-nav">
            <div class="sidebar-section">
              <p class="sidebar-section-title">Navigation Principale</p>
              <RouterLink 
                to="/student/dashboard" 
                class="sidebar-link"
                :class="{ active: $route.path === '/student/dashboard' }"
              >
                <FontAwesomeIcon icon="fa-solid fa-gauge" />
                <span>Tableau de bord</span>
              </RouterLink>

              <RouterLink 
                to="/student/offers" 
                class="sidebar-link"
                :class="{ active: $route.path.startsWith('/student/offers') }"
              >
                <FontAwesomeIcon icon="fa-solid fa-briefcase" />
                <span>Offres de stage</span>
                <span v-if="internshipStore.activeOffersCount > 0" class="sidebar-badge new">
                  {{ internshipStore.activeOffersCount }}
                </span>
              </RouterLink>

              <RouterLink 
                to="/student/applications" 
                class="sidebar-link"
                :class="{ active: $route.path.startsWith('/student/applications') }"
              >
                <FontAwesomeIcon icon="fa-solid fa-file-lines" />
                <span>Mes candidatures</span>
                <span v-if="applicationsStore.applicationsCount > 0" class="sidebar-badge">
                  {{ applicationsStore.applicationsCount }}
                </span>
              </RouterLink>
            </div>

            <div class="sidebar-section">
              <p class="sidebar-section-title">Mes Stages</p>
              <RouterLink 
                to="/student/internships" 
                class="sidebar-link"
                :class="{ active: $route.path.startsWith('/student/internships') }"
              >
                <FontAwesomeIcon icon="fa-solid fa-hospital" />
                <span>Stages en cours</span>
                <span v-if="internshipStore.activeInternshipsCount > 0" class="sidebar-badge active">
                  {{ internshipStore.activeInternshipsCount }}
                </span>
              </RouterLink>

              <RouterLink 
                to="/student/schedule" 
                class="sidebar-link"
                :class="{ active: $route.path.startsWith('/student/schedule') }"
              >
                <FontAwesomeIcon icon="fa-solid fa-calendar" />
                <span>Emploi du temps</span>
              </RouterLink>

              <RouterLink 
                to="/student/evaluations" 
                class="sidebar-link"
                :class="{ active: $route.path.startsWith('/student/evaluations') }"
              >
                <FontAwesomeIcon icon="fa-solid fa-chart-line" />
                <span>Évaluations</span>
                <span v-if="evaluationsStore.pendingEvaluationsCount > 0" class="sidebar-badge warning">
                  {{ evaluationsStore.pendingEvaluationsCount }}
                </span>
              </RouterLink>
            </div>

            <div class="sidebar-section">
              <p class="sidebar-section-title">Documents</p>
              <RouterLink 
                to="/student/documents" 
                class="sidebar-link"
                :class="{ active: $route.path.startsWith('/student/documents') }"
              >
                <FontAwesomeIcon icon="fa-solid fa-folder" />
                <span>Mes documents</span>
                <span v-if="documentsStore.pendingDocumentsCount > 0" class="sidebar-badge">
                  {{ documentsStore.pendingDocumentsCount }}
                </span>
              </RouterLink>
            </div>

            <div class="sidebar-section">
              <p class="sidebar-section-title">Mon Compte</p>
              <RouterLink 
                to="/student/profile" 
                class="sidebar-link"
                :class="{ active: $route.path.startsWith('/student/profile') }"
              >
                <FontAwesomeIcon icon="fa-solid fa-user" />
                <span>Mon profil</span>
              </RouterLink>

              <RouterLink 
                to="/student/messages" 
                class="sidebar-link"
                :class="{ active: $route.path.startsWith('/student/messages') }"
              >
                <FontAwesomeIcon icon="fa-solid fa-envelope" />
                <span>Messages</span>
                <span v-if="messagesStore.unreadCount > 0" class="sidebar-badge">
                  {{ messagesStore.unreadCount }}
                </span>
              </RouterLink>
            </div>
          </nav>
        </AppSidebar>

        <!-- Page Content -->
        <div class="page-content">
          <NavigationGuard />
          <slot />
        </div>
      </div>
    </main>

    <!-- Footer -->
    <AppFooter>
      <template #footer-left>
        <div class="footer-info">
          <p>&copy; 2025 Plateforme de Gestion des Stages Médicaux - Wilaya de Boumerdès</p>
        </div>
      </template>

      <template #footer-right>
        <div class="footer-stats">
          <span class="stat-item">
            <FontAwesomeIcon icon="fa-solid fa-briefcase" />
            {{ internshipStore.activeOffersCount }} offres actives
          </span>
          <span class="stat-item">
            <FontAwesomeIcon icon="fa-solid fa-file-lines" />
            {{ applicationsStore.applicationsCount }} candidatures
          </span>
        </div>
      </template>
    </AppFooter>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useAuthStore } from '@/stores/auth'
import { useApplicationsStore } from '@/stores/applications'
import { useInternshipAnnouncementsStore } from '@/stores/internshipAnnouncements'
import { useNotificationsStore } from '@/stores/notifications'
import { useEvaluationsStore } from '@/stores/evaluations'
import { useDocumentsStore } from '@/stores/documents'
import { useMessagesStore } from '@/stores/messages'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import NavigationGuard from '@/components/layout/NavigationGuard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const authStore = useAuthStore()
const applicationsStore = useApplicationsStore()
const internshipStore = useInternshipAnnouncementsStore()
const notificationsStore = useNotificationsStore()
const evaluationsStore = useEvaluationsStore()
const documentsStore = useDocumentsStore()
const messagesStore = useMessagesStore()

// Reactive state
const showUserMenu = ref(false)
const showNotifications = ref(false)

// Methods
const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
  showNotifications.value = false
}

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  showUserMenu.value = false
}

const handleLogout = async () => {
  try {
    await authStore.logout()
    router.push('/login')
  } catch (error) {
    console.error('Logout error:', error)
  }
}

// Fetch real data on component mount
const fetchData = async () => {
  try {
    await Promise.all([
      applicationsStore.fetchApplications(),
      internshipStore.fetchAnnouncements(),
      notificationsStore.fetchNotifications(),
      evaluationsStore.fetchEvaluations(),
      documentsStore.fetchDocuments(),
      messagesStore.fetchMessages()
    ])
  } catch (error) {
    console.error('Error fetching layout data:', error)
  }
}

// Close dropdowns when clicking outside
const handleClickOutside = (event) => {
  if (!event.target.closest('.user-menu-wrapper')) {
    showUserMenu.value = false
  }
  if (!event.target.closest('.notification-wrapper')) {
    showNotifications.value = false
  }
}

// Lifecycle
onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  fetchData()
  
  // Set up periodic data refresh (every 5 minutes)
  const interval = setInterval(fetchData, 5 * 60 * 1000)
  
  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
    clearInterval(interval)
  })
})
</script>

<style scoped lang="scss">

@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.app-header {
  background: $white;
  // بدلاً من lighten($error-color, 45%) استخدم:
  background: $error-color-lightened;
}
.student-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  background: white;
}

.content-wrapper {
  display: flex;
  min-height: calc(100vh - 120px);
}

.desktop-sidebar {
  flex: 0 0 280px;
  height: 100%;
  
  @media (max-width: 1024px) {
    display: none;
  }
}

.page-content {
  flex: 1;
  padding: 2rem;
  overflow-x: auto;
  
  @media (max-width: 768px) {
    padding: 1rem;
  }
}

// Header Styles
.header-brand {
  .brand-link {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    text-decoration: none;
    color: $primary-color;
    
    .brand-logo {
      width: 40px;
      height: 40px;
      background: $primary-color;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      
      svg {
        color: white;
        font-size: 1.25rem;
      }
    }
    
    .brand-text {
      font-size: 1.25rem;
      font-weight: 700;
      color: $primary-color;
    }
  }
}

.main-nav {
  display: flex;
  gap: 2rem;
  
  @media (max-width: 1200px) {
    gap: 1rem;
  }
  
  .nav-link {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    text-decoration: none;
    color: $text-color;
    border-radius: 6px;
    transition: all 0.2s ease;
    font-weight: 500;
    position: relative;
    
    &:hover {
      background: $background-light;
      color: $primary-color;
    }
    
    &.active {
      background: $primary-color;
      color: white;
    }
    
    .nav-badge {
      background: $error-color;
      color: white;
      border-radius: 10px;
      padding: 0.125rem 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      margin-left: 0.5rem;
    }
    
    svg {
      font-size: 0.875rem;
    }
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.notification-wrapper,
.user-menu-wrapper {
  position: relative;
}

.notification-btn,
.user-menu-btn {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  .notification-badge {
    position: absolute;
    top: -5px;
    right: -5px;
    background: $error-color;
    color: white;
    border-radius: 50%;
    width: 18px;
    height: 18px;
    font-size: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.user-menu-btn {
  .user-avatar {
    width: 32px;
    height: 32px;
    background: $primary-color;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    
    svg {
      color: white;
      font-size: 0.875rem;
    }
  }
  
  .user-name {
    font-weight: 500;
    
    @media (max-width: 768px) {
      display: none;
    }
  }
  
  .chevron {
    transition: transform 0.2s ease;
    
    &.rotated {
      transform: rotate(180deg);
    }
  }
}

// Dropdown Styles
.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid $border-color;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  min-width: 280px;
  z-index: 1000;
  margin-top: 0.5rem;
  
  .user-info {
    padding: 1.5rem;
    
    .user-avatar-large {
      width: 60px;
      height: 60px;
      background: $primary-color;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
      
      svg {
        color: white;
        font-size: 1.5rem;
      }
    }
    
    .user-details {
      text-align: center;
      
      .user-fullname {
        font-weight: 600;
        color: $text-color;
        margin: 0 0 0.25rem;
      }
      
      .user-email {
        color: $text-muted;
        font-size: 0.875rem;
        margin: 0 0 0.25rem;
      }
      
      .user-id {
        color: $text-muted;
        font-size: 0.75rem;
        margin: 0;
      }
    }
  }
  
  .dropdown-divider {
    height: 1px;
    background: $border-light;
    margin: 0.5rem 0;
  }
  
  .dropdown-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1.5rem;
    text-decoration: none;
    color: $text-color;
    border: none;
    background: none;
    width: 100%;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.2s ease;
    
    &:hover {
      background: $background-light;
    }
    
    &.logout-btn {
      color: $error-color;
      
      &:hover {
        background: lighten($error-color, 45%);
      }
    }
    
    svg {
      width: 16px;
      color: $text-muted;
    }
  }
}

// Sidebar Styles
.sidebar-user {
  padding: 1.5rem;
  border-bottom: 1px solid $border-light;
  
  .sidebar-avatar {
    width: 60px;
    height: 60px;
    background: $primary-color;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1rem;
    
    svg {
      color: white;
      font-size: 1.5rem;
    }
  }
  
  .sidebar-user-info {
    text-align: center;
    
    .sidebar-username {
      font-weight: 600;
      color: $text-color;
      margin: 0 0 0.25rem;
    }
    
    .sidebar-userrole {
      color: $primary-color;
      font-size: 0.875rem;
      margin: 0 0 0.25rem;
    }
    
    .sidebar-userid {
      color: $text-muted;
      font-size: 0.75rem;
      margin: 0;
    }
  }
}

.sidebar-nav {
  padding: 1rem 0;
}

.sidebar-section {
  margin-bottom: 1.5rem;
  
  .sidebar-section-title {
    font-size: 0.75rem;
    font-weight: 600;
    color: $text-muted;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 0 1.5rem 0.5rem;
    margin: 0;
  }
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  text-decoration: none;
  color: $text-color;
  transition: all 0.2s ease;
  position: relative;
  
  &:hover {
    background: $background-light;
    color: $primary-color;
  }
  
  &.active {
    background: lighten($primary-color, 45%);
    color: $primary-color;
    border-right: 3px solid $primary-color;
  }
  
  .sidebar-badge {
    margin-left: auto;
    background: $primary-color;
    color: white;
    border-radius: 10px;
    padding: 0.125rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 600;
    
    &.new {
      background: $success-color;
    }
    
    &.active {
      background: $primary-color;
    }
    
    &.warning {
      background: $warning-color;
    }
  }
  
  svg {
    width: 16px;
    color: currentColor;
  }
}

// Footer Styles
.footer-stats {
  display: flex;
  gap: 2rem;
  
  .stat-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    color: $text-muted;
    
    svg {
      color: $primary-color;
    }
  }
}

// Responsive Design
@media (max-width: 768px) {
  .main-nav {
    .nav-link {
      span {
        display: none;
      }
      
      .nav-badge {
        position: absolute;
        top: -5px;
        right: -5px;
      }
    }
  }
  
  .footer-stats {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>