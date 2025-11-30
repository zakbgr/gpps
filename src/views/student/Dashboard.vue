<template>
  <div class="student-dashboard">
    <div class="dashboard-header">
      <h1>Tableau de bord - Étudiant</h1>
      <p>Bienvenue, {{ user?.prenom }} {{ user?.name }}</p>
    </div>

    <div class="stats-grid">
      <BaseCard class="stat-card">
        <div class="stat-content">
          <h3>Mes Candidatures</h3>
          <div class="stat-value">{{ dashboardStats.applications_count || 0 }}</div>
          <div class="stat-label">candidatures envoyées</div>
        </div>
      </BaseCard>

      <BaseCard class="stat-card">
        <div class="stat-content">
          <h3>Stages en cours</h3>
          <div class="stat-value">{{ dashboardStats.active_internships_count || 0 }}</div>
          <div class="stat-label">stages actifs</div>
        </div>
      </BaseCard>

      <BaseCard class="stat-card">
        <div class="stat-content">
          <h3>Offres disponibles</h3>
          <div class="stat-value">{{ dashboardStats.available_offers_count || 0 }}</div>
          <div class="stat-label">offres actives</div>
        </div>
      </BaseCard>

      <BaseCard class="stat-card">
        <div class="stat-content">
          <h3>Évaluations</h3>
          <div class="stat-value">{{ dashboardStats.evaluations_count || 0 }}</div>
          <div class="stat-label">évaluations reçues</div>
        </div>
      </BaseCard>
    </div>

    <div class="dashboard-content">
      <div class="content-section">
        <div class="section-header">
          <h2>Offres récentes</h2>
          <router-link to="/student/offers" class="view-all">Voir tout</router-link>
        </div>
        <BaseCard>
          <div v-if="loading.offers" class="loading">Chargement...</div>
          <div v-else-if="recentOffers.length === 0" class="empty-state">
            Aucune offre disponible pour le moment.
          </div>
          <div v-else class="offers-list">
            <div 
              v-for="offer in recentOffers" 
              :key="offer.id" 
              class="offer-item"
              @click="$router.push({ name: 'student-offer-details', params: { id: offer.id } })"
            >
              <div class="offer-info">
                <h4>{{ offer.title }}</h4>
                <p class="offer-establishment">{{ offer.establishment?.name }}</p>
                <p class="offer-service">{{ offer.service?.name }}</p>
                <div class="offer-dates">
                  Du {{ formatDate(offer.start_date) }} au {{ formatDate(offer.end_date) }}
                </div>
              </div>
              <div class="offer-actions">
                <BaseButton 
                  v-if="!hasApplied(offer.id)"
                  size="small" 
                  variant="medical"
                  @click.stop="applyToOffer(offer)"
                  :loading="applyingOfferId === offer.id"
                >
                  Postuler
                </BaseButton>
                <span v-else class="applied-badge">Déjà postulé</span>
              </div>
            </div>
          </div>
        </BaseCard>
      </div>

      <div class="content-section">
        <div class="section-header">
          <h2>Mes candidatures récentes</h2>
          <router-link to="/student/applications" class="view-all">Voir tout</router-link>
        </div>
        <BaseCard>
          <div v-if="loading.applications" class="loading">Chargement...</div>
          <div v-else-if="recentApplications.length === 0" class="empty-state">
            Aucune candidature pour le moment.
          </div>
          <div v-else class="applications-list">
            <div 
              v-for="application in recentApplications" 
              :key="application.id" 
              class="application-item"
              @click="$router.push({ name: 'student-application-details', params: { id: application.id } })"
            >
              <div class="application-info">
                <h4>{{ application.internship_announcement?.title }}</h4>
                <p>{{ application.internship_announcement?.establishment?.name }}</p>
                <div class="application-status">
                  <StatusBadge :status="application.status" />
                </div>
              </div>
              <div class="application-date">
                {{ formatDate(application.date_of_application) }}
              </div>
            </div>
          </div>
        </BaseCard>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { internshipAnnouncementsAPI, candidaciesAPI, reportsAPI } from '@/utils/api/services'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'

const authStore = useAuthStore()

const user = computed(() => authStore.user)

const dashboardStats = ref({})
const recentOffers = ref([])
const recentApplications = ref([])
const applyingOfferId = ref(null)

const loading = reactive({
  offers: false,
  applications: false,
  stats: false
})

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR')
}

const hasApplied = (offerId) => {
  return recentApplications.value.some(app => app.internship_announcement?.id === offerId)
}

const applyToOffer = async (offer) => {
  applyingOfferId.value = offer.id
  try {
    const applicationData = {
      internship_announcement: offer.id,
      status: 'pending'
    }
    
    await candidaciesAPI.createCandidacy(applicationData)
    
    // Reload applications to reflect the new one
    await loadRecentApplications()
    
  } catch (error) {
    console.error('Error applying to offer:', error)
    alert('Erreur lors de la candidature: ' + (error.djangoMessage || error.message))
  } finally {
    applyingOfferId.value = null
  }
}

const loadDashboardStats = async () => {
  loading.stats = true
  try {
    const response = await reportsAPI.getStatistics()
    dashboardStats.value = response.data.student_stats || {}
  } catch (error) {
    console.error('Error loading dashboard stats:', error)
  } finally {
    loading.stats = false
  }
}

const loadRecentOffers = async () => {
  loading.offers = true
  try {
    const response = await internshipAnnouncementsAPI.getActiveAnnouncements()
    recentOffers.value = response.data.results ? response.data.results.slice(0, 5) : response.data.slice(0, 5)
  } catch (error) {
    console.error('Error loading recent offers:', error)
  } finally {
    loading.offers = false
  }
}

const loadRecentApplications = async () => {
  loading.applications = true
  try {
    const response = await candidaciesAPI.getMyCandidacies()
    recentApplications.value = response.data.results ? response.data.results.slice(0, 5) : response.data.slice(0, 5)
  } catch (error) {
    console.error('Error loading recent applications:', error)
  } finally {
    loading.applications = false
  }
}

const loadDashboardData = async () => {
  await Promise.all([
    loadDashboardStats(),
    loadRecentOffers(),
    loadRecentApplications()
  ])
}

onMounted(() => {
  loadDashboardData()
})
</script>

<style scoped>
.student-dashboard {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-header {
  margin-bottom: 30px;
}

.dashboard-header h1 {
  color: #2c3e50;
  margin-bottom: 8px;
}

.dashboard-header p {
  color: #7f8c8d;
  font-size: 16px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.stat-card {
  text-align: center;
  padding: 25px 20px;
}

.stat-content h3 {
  color: #7f8c8d;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 10px;
  text-transform: uppercase;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 5px;
}

.stat-label {
  color: #95a5a6;
  font-size: 14px;
}

.dashboard-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.content-section {
  background: white;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  color: #2c3e50;
  font-size: 20px;
}

.view-all {
  color: #3498db;
  text-decoration: none;
  font-size: 14px;
}

.view-all:hover {
  text-decoration: underline;
}

.loading, .empty-state {
  text-align: center;
  padding: 40px;
  color: #7f8c8d;
}

.offers-list, .applications-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.offer-item, .application-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #ecf0f1;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.offer-item:hover, .application-item:hover {
  border-color: #3498db;
  background-color: #f8f9fa;
}

.offer-info h4, .application-info h4 {
  color: #2c3e50;
  margin-bottom: 5px;
  font-size: 16px;
}

.offer-establishment, .offer-service, .application-info p {
  color: #7f8c8d;
  font-size: 14px;
  margin-bottom: 3px;
}

.offer-dates {
  color: #95a5a6;
  font-size: 12px;
}

.applied-badge {
  color: #27ae60;
  font-size: 12px;
  font-weight: 600;
}

.application-date {
  color: #95a5a6;
  font-size: 12px;
}

@media (max-width: 768px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>