<template>
  <div class="student-applications">
    <div class="page-header">
      <h1>Mes candidatures</h1>
      <p>Suivez l'état de vos candidatures de stage</p>
    </div>

    <BaseCard class="stats-section">
      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-number">{{ statusCount.pending }}</div>
          <div class="stat-label">En attente</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">{{ statusCount.accepted }}</div>
          <div class="stat-label">Acceptées</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">{{ statusCount.rejected }}</div>
          <div class="stat-label">Refusées</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">{{ applications.length }}</div>
          <div class="stat-label">Total</div>
        </div>
      </div>
    </BaseCard>

    <BaseCard>
      <div class="applications-table">
        <div class="table-header">
          <div class="table-row">
            <div class="table-cell">Offre</div>
            <div class="table-cell">Établissement</div>
            <div class="table-cell">Service</div>
            <div class="table-cell">Date de candidature</div>
            <div class="table-cell">Statut</div>
            <div class="table-cell">Actions</div>
          </div>
        </div>

        <div class="table-body">
          <div v-if="loading" class="loading-row">
            <div class="table-cell" colspan="6">Chargement des candidatures...</div>
          </div>

          <div v-else-if="applications.length === 0" class="empty-row">
            <div class="table-cell" colspan="6">
              <div class="empty-state">
                <div class="empty-icon">📝</div>
                <h3>Aucune candidature</h3>
                <p>Vous n'avez pas encore postulé à des offres de stage.</p>
                <BaseButton 
                  @click="$router.push({ name: 'student-offers' })"
                  variant="medical"
                >
                  Parcourir les offres
                </BaseButton>
              </div>
            </div>
          </div>

          <div 
            v-else
            v-for="application in applications" 
            :key="application.id" 
            class="table-row application-row"
          >
            <div class="table-cell">
              <div class="offer-title">
                {{ application.internship_announcement?.title }}
              </div>
            </div>
            <div class="table-cell">
              {{ application.internship_announcement?.establishment?.name }}
            </div>
            <div class="table-cell">
              {{ application.internship_announcement?.service?.name }}
            </div>
            <div class="table-cell">
              {{ formatDate(application.date_of_application) }}
            </div>
            <div class="table-cell">
              <StatusBadge :status="application.status" />
              <div 
                v-if="application.reason_of_refusal" 
                class="refusal-reason"
                :title="application.reason_of_refusal"
              >
                📝
              </div>
            </div>
            <div class="table-cell">
              <div class="actions">
                <BaseButton 
                  size="small" 
                  variant="outline" 
                  @click="viewApplicationDetails(application)"
                >
                  Détails
                </BaseButton>
                <BaseButton 
                  v-if="application.status === 'pending'" 
                  size="small" 
                  variant="danger" 
                  @click="cancelApplication(application)"
                  :loading="cancellingApplicationId === application.id"
                >
                  Annuler
                </BaseButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Cancel Application Modal -->
    <BaseModal 
      :show="showCancelModal" 
      title="Annuler la candidature" 
      @close="showCancelModal = false"
    >
      <div v-if="selectedApplication" class="cancel-modal">
        <p>Êtes-vous sûr de vouloir annuler votre candidature pour :</p>
        <p class="offer-title"><strong>{{ selectedApplication?.internship_announcement?.title }}</strong></p>
        
        <div class="modal-actions">
          <BaseButton @click="showCancelModal = false" variant="outline">
            Non, garder
          </BaseButton>
          <BaseButton @click="confirmCancel" variant="danger" :loading="cancellingApplicationId !== null">
            Oui, annuler
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { candidaciesAPI } from '@/utils/api/services'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'

const router = useRouter()

const loading = ref(false)
const applications = ref([])
const showCancelModal = ref(false)
const selectedApplication = ref(null)
const cancellingApplicationId = ref(null)

const statusCount = computed(() => {
  const counts = { pending: 0, accepted: 0, rejected: 0, cancelled: 0 }
  applications.value.forEach(app => {
    if (counts[app.status] !== undefined) {
      counts[app.status]++
    }
  })
  return counts
})

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR')
}

const viewApplicationDetails = (application) => {
  router.push({ 
    name: 'student-application-details', 
    params: { id: application.id } 
  })
}

const cancelApplication = (application) => {
  selectedApplication.value = application
  showCancelModal.value = true
}

const confirmCancel = async () => {
  if (!selectedApplication.value) return
  
  cancellingApplicationId.value = selectedApplication.value.id
  try {
    await candidaciesAPI.updateCandidacyStatus(
      selectedApplication.value.id, 
      'cancelled',
      `Candidature annulée par l'étudiant `
    )
    
    // Update local state
    const appIndex = applications.value.findIndex(app => app.id === selectedApplication.value.id)
    if (appIndex !== -1) {
      applications.value[appIndex].status = 'cancelled'
      applications.value[appIndex].reason_of_refusal = `Candidature annulée par l'étudiant`
    }
    
    showCancelModal.value = false
    selectedApplication.value = null
  } catch (error) {
    console.error('Error cancelling application:', error)
    alert(`Erreur lors de l'annulation: ` + (error.djangoMessage || error.message))
  } finally {
    cancellingApplicationId.value = null
  }
}

const loadApplications = async () => {
  loading.value = true
  try {
    const response = await candidaciesAPI.getMyCandidacies()
    applications.value = response.data.results || response.data
  } catch (error) {
    console.error('Error loading applications:', error)
    alert('Erreur lors du chargement des candidatures: ' + (error.djangoMessage || error.message))
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadApplications()
})
</script>

<style scoped>
.student-applications {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  color: #2c3e50;
  margin-bottom: 8px;
}

.page-header p {
  color: #7f8c8d;
}

.stats-section {
  margin-bottom: 30px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
}

.stat-item {
  text-align: center;
  padding: 15px;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 5px;
}

.stat-label {
  color: #7f8c8d;
  font-size: 14px;
  text-transform: uppercase;
  font-weight: 600;
}

.applications-table {
  width: 100%;
}

.table-header {
  background-color: #f8f9fa;
  border-bottom: 2px solid #e9ecef;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1.5fr 1.5fr 1fr 1fr 1.5fr;
  gap: 15px;
  padding: 15px;
  align-items: center;
}

.table-header .table-row {
  font-weight: 600;
  color: #495057;
  font-size: 14px;
}

.table-body .table-row {
  border-bottom: 1px solid #e9ecef;
  transition: background-color 0.2s ease;
}

.table-body .table-row:hover {
  background-color: #f8f9fa;
}

.table-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.offer-title {
  font-weight: 500;
  color: #2c3e50;
}

.refusal-reason {
  cursor: help;
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.loading-row, .empty-row {
  text-align: center;
  padding: 40px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.empty-state h3 {
  color: #2c3e50;
  margin: 0;
}

.empty-state p {
  color: #7f8c8d;
  margin: 0;
}

.cancel-modal {
  text-align: center;
}

.cancel-modal p {
  margin-bottom: 15px;
}

.offer-title {
  font-size: 16px;
  color: #2c3e50;
  margin: 15px 0;
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 20px;
}

@media (max-width: 1024px) {
  .table-row {
    grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1.5fr;
  }
}

@media (max-width: 768px) {
  .table-header {
    display: none;
  }
  
  .table-row {
    grid-template-columns: 1fr;
    gap: 10px;
    padding: 20px;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    margin-bottom: 10px;
  }
  
  .table-cell {
    justify-content: space-between;
    border-bottom: 1px solid #f8f9fa;
    padding: 5px 0;
  }
  
  .table-cell:last-child {
    border-bottom: none;
  }
  
  .table-cell::before {
    content: attr(data-label);
    font-weight: 600;
    color: #495057;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>