<template>
  <div class=\"profile-container\">
    <BaseCard>
      <h2>Mon Profil</h2>
      <div class=\"profile-info\">
        <p><strong>Nom :</strong> {{ user?.name || 'Non défini' }}</p>
        <p><strong>Email :</strong> {{ user?.email || 'Non défini' }}</p>
        <p><strong>Rôle :</strong> {{ user?.role || 'Non défini' }}</p>
      </div>
      <BaseButton @click=\"logout\" variant=\"danger\">
        Se déconnecter
      </BaseButton>
    </BaseCard>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const authStore = useAuthStore()

const user = computed(() => authStore.user)

const logout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.profile-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.profile-info {
  margin: 20px 0;
}

.profile-info p {
  margin: 10px 0;
  padding: 10px;
  background: #f8f9fa;
  border-radius: 4px;
}
</style>
