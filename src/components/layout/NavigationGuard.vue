 
<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotifications } from '@/composables/useNotifications'

const router = useRouter()
const authStore = useAuthStore()
const { showError } = useNotifications()

onMounted(async () => {
  try {
    // Initialize auth state
    const isAuthenticated = await authStore.initializeAuth()
    
    if (!isAuthenticated && router.currentRoute.value.meta.requiresAuth) {
      router.push('/login')
    }
  } catch (error) {
    console.error('Navigation guard error:', error)
    showError('Erreur lors de l\'initialisation de la session')
  }
})
</script>