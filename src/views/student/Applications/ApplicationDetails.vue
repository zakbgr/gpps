<template>
  <div class="application-details">
    <div v-if="loading" class="loading">
      <div class="loading-spinner"></div>
      <p>Chargement des détails de la candidature...</p>
    </div>

    <div v-else-if="!application" class="not-found">
      <h1>Candidature non trouvée</h1>
      <p>La candidature que vous recherchez n'existe pas ou a été supprimée.</p>
      <BaseButton @click="$router.push({ name: 'student-applications' })" variant="medical">
        Retour aux candidatures
      </BaseButton>
    </div>

    <div v-else class="application-content">
      <div class="page-header">
        <BaseButton 
          @click="$router.push({ name: 'student-applications' })" 
          variant="outline" 
          class="back-button"
        >
          ← Retour aux candidatures
        </BaseButton>
        <h1>Détails de la candidature</h1>
        <div class="application-meta">
          <StatusBadge :status="application.status" />
          <span class="application-date">
            Candidature du {{ formatDate(application.date_of_application) }}
          </span>
        </div>
      </div>

      <div class="content-grid">
        <div class="main-content">
          <BaseCard class="offer-info">
            <h2>Offre de stage</h2>
            <div class="offer-details">
              <div class="detail-item">
                <span class="label">Titre:</span>
                <span class="value">{{ application.internship_announcement?.title }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Établissement:</span>
                <span class="value">{{ application.internship_announcement?.establishment?.name }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Service:</span>
                <span class="value">{{ application.internship_announcement?.service?.name }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Période:</span>
                <span class="value">
                  Du {{ formatDate(application.internship_announcement?.start_date) }} 
                  au {{ formatDate(application.internship_announcement?.end_date) }}
                </span>
              </div>
              <div class="detail-item">
                <span class="label">Description:</span>
                <span class="value description-text">
                  {{ application.internship_announcement?.description }}
                </span>
              </div>
            </div>
          </BaseCard>

          <BaseCard class="status-history" v-if="statusHistory.length > 0">
            <h2>Historique du statut</h2>
            <div class="timeline">
              <div 
                v-for="(status, index) in statusHistory" 
                :key="index" 
                class="timeline-item"
              >
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                  <div class="status-info">
                    <StatusBadge :status="status.status" />
                    <span class="status-date">{{ formatDateTime(status.date) }}</span>
                  </div>
                  <p v-if="status.reason" class="status-reason">{{ status.reason }}</p>
                </div>
              </div>
            </div>
          </BaseCard>
        </div>

        <div class="sidebar">
          <BaseCard class="actions-section">
            <h3>Actions</h3>
            <div class="action-buttons">
              <BaseButton 
                v-if="application.status === 'pending'" 
                @click="cancelApplication" 
                variant="danger" 
                block
                :loading="cancelling"
              >
                Annuler la candidature
              </BaseButton>
              <BaseButton 
                @click="viewOffer" 
                variant="outline-medical" 
                block
              >
                Voir l'offre
              </BaseButton>
              <BaseButton 
                @click="downloadApplication" 
                variant="outline" 
                block
              >
                Télécharger en PDF
              </BaseButton>
            </div>
          </BaseCard>

          <BaseCard class="contact-info" v-if="application.internship_announcement?.establishment">
            <h3>Contact</h3>
            <div class="contact-details">
              <div class="contact-item">
                <span class="label">Établissement:</span>
                <span class="value">{{ application.internship_announcement.establishment.name }}</span>
              </div>
              <div class="contact-item">
                <span class="label">Adresse:</span>
                <span class="value">{{ application.internship_announcement.establishment.address }}</span>
              </div>
              <div class="contact-item">
                <span class="label">Téléphone:</span>
                <span class="value">{{ application.internship_announcement.establishment.telephone }}</span>
              </div>
              <div class="contact-item">
                <span class="label">Email:</span>
                <span class="value">{{ application.internship_announcement.establishment.email }}</span>
              </div>
            </div>
          </BaseCard>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { candidaciesAPI } from '@/utils/api/services'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const cancelling = ref(false)
const application = ref(null)
const statusHistory = ref([])

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR')
}

const formatDateTime = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('fr-FR')
}

const cancelApplication = async () => {
  if (!application.value) return
  
  if (!confirm('Êtes-vous sûr de vouloir annuler cette candidature ?')) {
    return
  }
  
  cancelling.value = true
  try {
    await candidaciesAPI.updateCandidacyStatus(
      application.value.id, 
      'cancelled',
      `Candidature annulée par l'étudiant `
    )
    
    application.value.status = 'cancelled'
    statusHistory.value.unshift({
      status: 'cancelled',
      date: new Date().toISOString(),
      reason:  `Candidature annulée par l'étudiant `
    })
    
  } catch (error) {
    console.error('Error cancelling application:', error)
    alert(`Erreur lors de l'annulation:  ` + (error.djangoMessage || error.message))
  } finally {
    cancelling.value = false
  }
}

const viewOffer = () => {
  if (application.value?.internship_announcement?.id) {
    router.push({ 
      name: 'student-offer-details', 
      params: { id: application.value.internship_announcement.id } 
    })
  }
}

const downloadApplication = async () => {
  try {
    // This would typically generate a PDF
    console.log('Downloading application PDF...')
    alert('Fonctionnalité de téléchargement PDF en cours de développement')
  } catch (error) {
    console.error('Error downloading application:', error)
    alert('Erreur lors du téléchargement: ' + (error.djangoMessage || error.message))
  }
}

const loadApplicationDetails = async () => {
  const applicationId = route.params.id
  if (!applicationId) return
  
  loading.value = true
  try {
    const response = await candidaciesAPI.getCandidacy(applicationId)
    application.value = response.data
    
    // Build status history (this would typically come from the API)
    statusHistory.value = [
      {
        status: application.value.status,
        date: application.value.date_of_application,
        reason: application.value.reason_of_refusal
      }
    ]
    
  } catch (error) {
    console.error('Error loading application details:', error)
    alert('Erreur lors du chargement: ' + (error.djangoMessage || error.message))
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadApplicationDetails()
})
</script>

<style scoped>
.application-details {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.loading, .not-found {
  text-align: center;
  padding: 60px 20px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.not-found h1 {
  color: #2c3e50;
  margin-bottom: 15px;
}

.not-found p {
  color: #7f8c8d;
  margin-bottom: 25px;
}

.page-header {
  margin-bottom: 30px;
}

.back-button {
  margin-bottom: 20px;
}

.page-header h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 28px;
}

.application-meta {
  display: flex;
  align-items: center;
  gap: 15px;
}

.application-date {
  color: #7f8c8d;
  font-size: 14px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 30px;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.offer-info h2,
.status-history h2 {
  color: #2c3e50;
  margin-bottom: 20px;
  font-size: 20px;
}

.offer-details {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.detail-item {
  display: flex;
  gap: 15px;
  padding: 10px 0;
  border-bottom: 1px solid #f8f9fa;
}

.detail-item:last-child {
  border-bottom: none;
  flex-direction: column;
}

.detail-item .label {
  color: #7f8c8d;
  font-weight: 500;
  min-width: 120px;
}

.detail-item .value {
  color: #2c3e50;
  font-weight: 500;
  flex: 1;
}

.description-text {
  line-height: 1.6;
  color: #5d6d7e;
  white-space: pre-line;
}

.timeline {
  position: relative;
  padding-left: 20px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #e9ecef;
}

.timeline-item {
  position: relative;
  margin-bottom: 20px;
}

.timeline-marker {
  position: absolute;
  left: -26px;
  top: 5px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #3498db;
  border: 2px solid white;
}

.timeline-content {
  background: white;
  padding: 15px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.status-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.status-date {
  color: #7f8c8d;
  font-size: 12px;
}

.status-reason {
  color: #5d6d7e;
  font-size: 14px;
  margin: 0;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 4px;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.actions-section h3,
.contact-info h3 {
  color: #2c3e50;
  margin-bottom: 15px;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.contact-details {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.contact-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px 0;
  border-bottom: 1px solid #f8f9fa;
}

.contact-item:last-child {
  border-bottom: none;
}

.contact-item .label {
  color: #7f8c8d;
  font-size: 12px;
  font-weight: 500;
}

.contact-item .value {
  color: #2c3e50;
  font-size: 14px;
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .sidebar {
    order: -1;
  }
}

@media (max-width: 768px) {
  .detail-item {
    flex-direction: column;
    gap: 5px;
  }
  
  .detail-item .label {
    min-width: auto;
  }
}
</style>