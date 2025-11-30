<template>
  <StudentLayout>
    <div class="student-offers">
      <!-- Page Header -->
      <div class="page-header">
        <h1 class="page-title">Offres de Stage Médical</h1>
        <p class="page-subtitle">
          Découvrez les opportunités de stage disponibles dans les hôpitaux partenaires
        </p>
      </div>

      <!-- Search and Filters Section -->
      <SearchFilters
        :show-status-filter="false"
        :show-date-filter="false"
        :initial-filters="initialSearchFilters"
        @filters-change="handleFiltersChange"
        @filters-reset="handleFiltersReset"
      >
        <!-- Custom filters slot -->
        <template #additional-filters>
          <div class="custom-filters">
            <div class="filter-group">
              <label class="filter-label">Établissement</label>
              <select v-model="customFilters.establishment" class="filter-select">
                <option value="">Tous les établissements</option>
                <option 
                  v-for="establishment in establishments" 
                  :key="establishment.id" 
                  :value="establishment.id"
                >
                  {{ establishment.name }}
                </option>
              </select>
            </div>

            <div class="filter-group">
              <label class="filter-label">Service Hospitalier</label>
              <select v-model="customFilters.service" class="filter-select">
                <option value="">Tous les services</option>
                <option 
                  v-for="service in services" 
                  :key="service.id" 
                  :value="service.id"
                >
                  {{ service.name }}
                </option>
              </select>
            </div>

            <div class="filter-group">
              <label class="filter-label">Statut de l'offre</label>
              <select v-model="customFilters.status" class="filter-select">
                <option value="">Tous les statuts</option>
                <option value="active">Actives</option>
                <option value="upcoming">À venir</option>
                <option value="closed">Clôturées</option>
              </select>
            </div>
          </div>
        </template>
      </SearchFilters>

      <!-- Results Section -->
      <div class="results-section">
        <div class="results-header">
          <div class="results-info">
            <span v-if="!loading" class="results-count">
              {{ filteredOffers.length }} offre(s) trouvée(s)
            </span>
            <span v-else class="results-count">
              Chargement...
            </span>
          </div>
          
          <div class="results-actions">
            <BaseButton
              @click="refreshOffers"
              variant="outline"
              size="small"
              :loading="loading"
            >
              <FontAwesomeIcon icon="fa-solid fa-refresh" />
              Actualiser
            </BaseButton>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
          <LoadingSpinner size="large" />
          <p>Chargement des offres de stage...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="error-state">
          <div class="error-icon">⚠️</div>
          <h3>Erreur de chargement</h3>
          <p>{{ error }}</p>
          <BaseButton @click="loadOffers" variant="primary">
            Réessayer
          </BaseButton>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredOffers.length === 0" class="empty-state">
          <div class="empty-icon">📋</div>
          <h3>Aucune offre trouvée</h3>
          <p v-if="hasActiveFilters">
            Aucune offre ne correspond à vos critères de recherche.
          </p>
          <p v-else>
            Aucune offre de stage n'est disponible pour le moment.
          </p>
          <BaseButton v-if="hasActiveFilters" @click="handleFiltersReset" variant="primary">
            Voir toutes les offres
          </BaseButton>
        </div>

        <!-- Offers Grid -->
        <div v-else class="offers-grid">
          <BaseCard 
            v-for="offer in paginatedOffers" 
            :key="offer.id" 
            class="offer-card"
            :hover="true"
          >
            <!-- Offer Header -->
            <div class="offer-header">
              <div class="offer-title-section">
                <h3 class="offer-title">{{ offer.title }}</h3>
                <div class="offer-meta">
                  <span class="publication-date">
                    Publiée le {{ formatDate(offer.publication_date) }}
                  </span>
                </div>
              </div>
              <StatusBadge :status="getOfferStatus(offer)" />
            </div>

            <!-- Offer Details -->
            <div class="offer-details">
              <div class="detail-row">
                <div class="detail-item">
                  <FontAwesomeIcon icon="fa-solid fa-hospital" class="icon" />
                  <div class="detail-content">
                    <span class="detail-label">Établissement</span>
                    <span class="detail-value">{{ offer.establishment?.name }}</span>
                  </div>
                </div>
                
                <div class="detail-item">
                  <FontAwesomeIcon icon="fa-solid fa-stethoscope" class="icon" />
                  <div class="detail-content">
                    <span class="detail-label">Service</span>
                    <span class="detail-value">{{ offer.service?.name }}</span>
                  </div>
                </div>
              </div>

              <div class="detail-row">
                <div class="detail-item">
                  <FontAwesomeIcon icon="fa-solid fa-calendar" class="icon" />
                  <div class="detail-content">
                    <span class="detail-label">Période</span>
                    <span class="detail-value">
                      {{ formatDate(offer.start_date) }} - {{ formatDate(offer.end_date) }}
                    </span>
                  </div>
                </div>
                
                <div class="detail-item">
                  <FontAwesomeIcon icon="fa-solid fa-users" class="icon" />
                  <div class="detail-content">
                    <span class="detail-label">Places</span>
                    <span class="detail-value">
                      {{ offer.number_of_positions }} disponible(s)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Offer Description -->
            <div class="offer-description">
              <p>{{ truncateText(offer.description, 120) }}</p>
            </div>

            <!-- Offer Statistics -->
            <div class="offer-stats">
              <div class="stat-item">
                <span class="stat-label">Candidatures</span>
                <span class="stat-value">{{ offer.application_count || 0 }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Durée</span>
                <span class="stat-value">{{ calculateDuration(offer) }} jours</span>
              </div>
            </div>

            <!-- Offer Actions -->
            <div class="offer-actions">
              <BaseButton 
                @click="viewOfferDetails(offer.id)"
                variant="outline"
                class="action-btn"
              >
                <FontAwesomeIcon icon="fa-solid fa-eye" />
                Voir détails
              </BaseButton>
              
              <div v-if="hasApplied(offer.id)" class="application-status">
                <span class="applied-badge">
                  <FontAwesomeIcon icon="fa-solid fa-check" />
                  Candidature envoyée
                </span>
              </div>
              <BaseButton 
                v-else-if="getOfferStatus(offer) === 'active'"
                @click="applyToOffer(offer)"
                variant="primary"
                class="action-btn"
                :loading="applyingOfferId === offer.id"
                :disabled="!canApply(offer)"
              >
                <FontAwesomeIcon icon="fa-solid fa-paper-plane" />
                Postuler
              </BaseButton>
              <div v-else class="status-message">
                <span :class="getStatusBadgeClass(offer)">
                  {{ getStatusMessage(offer) }}
                </span>
              </div>
            </div>
          </BaseCard>
        </div>

        <!-- Pagination -->
        <div v-if="!loading && !error && filteredOffers.length > 0" class="pagination-section">
          <div class="pagination-info">
            Affichage de {{ pagination.startIndex + 1 }} à {{ pagination.endIndex }} 
            sur {{ filteredOffers.length }} offre(s)
          </div>
          
          <div class="pagination-controls">
            <BaseButton 
              @click="prevPage" 
              :disabled="pagination.currentPage === 1"
              variant="outline"
              size="small"
            >
              <FontAwesomeIcon icon="fa-solid fa-chevron-left" />
              Précédent
            </BaseButton>
            
            <span class="pagination-numbers">
              Page {{ pagination.currentPage }} sur {{ pagination.totalPages }}
            </span>
            
            <BaseButton 
              @click="nextPage" 
              :disabled="pagination.currentPage === pagination.totalPages"
              variant="outline"
              size="small"
            >
              Suivant
              <FontAwesomeIcon icon="fa-solid fa-chevron-right" />
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useAuthStore } from '@/stores/auth'
import { useInternshipAnnouncementsStore } from '@/stores/internshipAnnouncements'
import { useApplicationsStore } from '@/stores/applications'
import { useNotifications } from '@/composables/useNotifications'
import { usePagination } from '@/composables/usePagination'
import { formatDate } from '@/utils/helpers/dateFormatter'
import StudentLayout from '@/layouts/StudentLayout.vue'
import SearchFilters from '@/components/shared/SearchFilters.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'

const router = useRouter()
const authStore = useAuthStore()
const announcementsStore = useInternshipAnnouncementsStore()
const applicationsStore = useApplicationsStore()
const { showSuccess, showError } = useNotifications()

// Reactive data
const loading = ref(false)
const error = ref('')
const applyingOfferId = ref(null)
const establishments = ref([])
const services = ref([])

// Filters
const searchFilters = reactive({
  search: ''
})

const customFilters = reactive({
  establishment: '',
  service: '',
  status: ''
})

const initialSearchFilters = {
  search: ''
}

// Combined filters for internal use
const combinedFilters = computed(() => ({
  ...searchFilters,
  ...customFilters
}))

// Pagination
const { pagination, paginatedItems: paginatedOffers, ...paginationMethods } = usePagination()

// Computed properties
const filteredOffers = computed(() => {
  let filtered = announcementsStore.announcements

  // Apply search filter
  if (combinedFilters.value.search) {
    const searchLower = combinedFilters.value.search.toLowerCase()
    filtered = filtered.filter(offer => 
      offer.title?.toLowerCase().includes(searchLower) ||
      offer.description?.toLowerCase().includes(searchLower) ||
      offer.establishment?.name?.toLowerCase().includes(searchLower) ||
      offer.service?.name?.toLowerCase().includes(searchLower)
    )
  }

  // Apply establishment filter
  if (combinedFilters.value.establishment) {
    filtered = filtered.filter(offer => offer.establishment?.id == combinedFilters.value.establishment)
  }

  // Apply service filter
  if (combinedFilters.value.service) {
    filtered = filtered.filter(offer => offer.service?.id == combinedFilters.value.service)
  }

  // Apply status filter
  if (combinedFilters.value.status) {
    filtered = filtered.filter(offer => getOfferStatus(offer) === combinedFilters.value.status)
  }

  return filtered
})

const hasActiveFilters = computed(() => {
  return Object.values(combinedFilters.value).some(value => 
    value !== '' && value !== null && value !== undefined
  )
})

// Methods
const truncateText = (text, length) => {
  if (!text) return 'Aucune description disponible.'
  return text.length > length ? text.substring(0, length) + '...' : text
}

const getOfferStatus = (offer) => {
  if (!offer.start_date || !offer.end_date) return 'unknown'
  
  const today = new Date()
  const startDate = new Date(offer.start_date)
  const endDate = new Date(offer.end_date)
  
  if (today < startDate) return 'upcoming'
  if (today > endDate) return 'closed'
  return 'active'
}

const getStatusMessage = (offer) => {
  const status = getOfferStatus(offer)
  const messages = {
    active: 'Disponible',
    upcoming: 'Bientôt disponible',
    closed: 'Clôturée',
    unknown: 'Statut inconnu'
  }
  return messages[status]
}

const getStatusBadgeClass = (offer) => {
  const status = getOfferStatus(offer)
  const classes = {
    active: 'status-active',
    upcoming: 'status-upcoming',
    closed: 'status-closed',
    unknown: 'status-unknown'
  }
  return classes[status]
}

const calculateDuration = (offer) => {
  if (!offer.start_date || !offer.end_date) return 0
  const start = new Date(offer.start_date)
  const end = new Date(offer.end_date)
  const diffTime = Math.abs(end - start)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

const hasApplied = (offerId) => {
  return applicationsStore.applications.some(app => 
    app.internship_announcement?.id === offerId || app.internship_announcement === offerId
  )
}

const canApply = (offer) => {
  const status = getOfferStatus(offer)
  return status === 'active' && 
         offer.number_of_positions > (offer.application_count || 0) &&
         !hasApplied(offer.id)
}

const viewOfferDetails = (offerId) => {
  router.push({ name: 'student-offer-details', params: { id: offerId } })
}

const applyToOffer = async (offer) => {
  applyingOfferId.value = offer.id
  try {
    await applicationsStore.createApplication({
      internship_announcement: offer.id,
      student: authStore.user.id
    })
    
    showSuccess('Candidature envoyée avec succès!')
    
    // Refresh offers to update application count
    await loadOffers()
    
  } catch (err) {
    showError(err.message || 'Erreur lors de la candidature')
  } finally {
    applyingOfferId.value = null
  }
}

const handleFiltersChange = (filters) => {
  Object.assign(searchFilters, filters)
  paginationMethods.goToPage(1)
}

const handleFiltersReset = () => {
  // Reset search filters (handled by SearchFilters component)
  // Reset custom filters
  Object.keys(customFilters).forEach(key => {
    customFilters[key] = ''
  })
  paginationMethods.goToPage(1)
}

const refreshOffers = async () => {
  await loadOffers()
}

// Data loading methods
const loadOffers = async () => {
  loading.value = true
  error.value = ''
  
  try {
    await Promise.all([
      announcementsStore.fetchAnnouncements(),
      applicationsStore.fetchApplications(),
      fetchEstablishments(),
      fetchServices()
    ])
  } catch (err) {
    error.value = err.message || 'Erreur lors du chargement des données'
    console.error('Error loading offers:', err)
  } finally {
    loading.value = false
  }
}

const fetchEstablishments = async () => {
  try {
    // This would typically come from your API
    // For now, we'll extract from existing offers
    const uniqueEstablishments = new Map()
    announcementsStore.announcements.forEach(offer => {
      if (offer.establishment && !uniqueEstablishments.has(offer.establishment.id)) {
        uniqueEstablishments.set(offer.establishment.id, offer.establishment)
      }
    })
    establishments.value = Array.from(uniqueEstablishments.values())
  } catch (err) {
    console.error('Error fetching establishments:', err)
  }
}

const fetchServices = async () => {
  try {
    // This would typically come from your API
    // For now, we'll extract from existing offers
    const uniqueServices = new Map()
    announcementsStore.announcements.forEach(offer => {
      if (offer.service && !uniqueServices.has(offer.service.id)) {
        uniqueServices.set(offer.service.id, offer.service)
      }
    })
    services.value = Array.from(uniqueServices.values())
  } catch (err) {
    console.error('Error fetching services:', err)
  }
}

// Pagination methods
const nextPage = () => {
  if (pagination.currentPage < pagination.totalPages) {
    paginationMethods.nextPage()
  }
}

const prevPage = () => {
  if (pagination.currentPage > 1) {
    paginationMethods.prevPage()
  }
}

// Watchers
watch(filteredOffers, (newOffers) => {
  paginationMethods.updateItems(newOffers)
})

// Lifecycle
onMounted(async () => {
  await loadOffers()
  paginationMethods.updateItems(filteredOffers.value)
})
</script>

<style scoped lang="scss">
@import '@/assets/styles/variables';

.student-offers {
  padding: 0;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 2rem;
  text-align: center;

  .page-title {
    color: $primary-color;
    margin-bottom: 0.5rem;
    font-size: 2.25rem;
    font-weight: 700;
  }

  .page-subtitle {
    color: $text-muted;
    font-size: 1.125rem;
    margin: 0;
  }
}

.custom-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 1rem;

  .filter-group {
    .filter-label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: $text-color;
      font-size: 0.875rem;
    }

    .filter-select {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid $border-color;
      border-radius: 6px;
      background: white;
      font-size: 0.875rem;
      
      &:focus {
        outline: none;
        border-color: $primary-color;
      }
    }
  }
}

.results-section {
  .results-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;

    .results-count {
      font-weight: 600;
      color: $text-color;
    }
  }
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 3rem 2rem;
  
  p {
    color: $text-muted;
    margin-top: 1rem;
  }
}

.error-state {
  .error-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
  }

  h3 {
    color: $error-color;
    margin-bottom: 0.5rem;
  }
}

.empty-state {
  .empty-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
  }

  h3 {
    color: $text-color;
    margin-bottom: 0.5rem;
  }
}

.offers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.offer-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  }
}

.offer-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
  gap: 1rem;

  .offer-title-section {
    flex: 1;
    
    .offer-title {
      color: $primary-color;
      font-size: 1.25rem;
      font-weight: 600;
      margin: 0 0 0.5rem 0;
      line-height: 1.4;
    }

    .offer-meta {
      .publication-date {
        font-size: 0.875rem;
        color: $text-muted;
      }
    }
  }
}

.offer-details {
  margin-bottom: 1rem;

  .detail-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .detail-item {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;

    .icon {
      font-size: 1rem;
      color: $primary-color;
      margin-top: 0.125rem;
      width: 16px;
    }

    .detail-content {
      display: flex;
      flex-direction: column;
      
      .detail-label {
        font-size: 0.75rem;
        color: $text-muted;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .detail-value {
        font-size: 0.875rem;
        color: $text-color;
        font-weight: 600;
      }
    }
  }
}

.offer-description {
  flex: 1;
  margin-bottom: 1.5rem;

  p {
    color: $text-muted;
    font-size: 0.875rem;
    line-height: 1.5;
    margin: 0;
  }
}

.offer-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: $background-light;
  border-radius: 6px;

  .stat-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    
    .stat-label {
      font-size: 0.75rem;
      color: $text-muted;
      margin-bottom: 0.25rem;
    }

    .stat-value {
      font-size: 1.125rem;
      font-weight: 700;
      color: $primary-color;
    }
  }
}

.offer-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-top: auto;

  .action-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }

  .application-status,
  .status-message {
    flex: 1;
    text-align: center;
  }

  .applied-badge {
    color: $success-color;
    font-weight: 600;
    font-size: 0.875rem;
    padding: 0.5rem 1rem;
    background: lighten($success-color, 45%);
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .status-active {
    color: $success-color;
    font-weight: 600;
  }

  .status-upcoming {
    color: $warning-color;
    font-weight: 600;
  }

  .status-closed {
    color: $error-color;
    font-weight: 600;
  }

  .status-unknown {
    color: $text-muted;
    font-weight: 600;
  }
}

.pagination-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 0;
  border-top: 1px solid $border-color;

  .pagination-info {
    color: $text-muted;
    font-size: 0.875rem;
  }

  .pagination-controls {
    display: flex;
    align-items: center;
    gap: 1rem;

    .pagination-numbers {
      color: $text-color;
      font-weight: 600;
      font-size: 0.875rem;
    }
  }
}

// Responsive Design
@media (max-width: 768px) {
  .student-offers {
    padding: 1rem;
  }

  .page-header {
    .page-title {
      font-size: 1.75rem;
    }
    
    .page-subtitle {
      font-size: 1rem;
    }
  }

  .custom-filters {
    grid-template-columns: 1fr;
  }

  .offers-grid {
    grid-template-columns: 1fr;
  }

  .offer-details {
    .detail-row {
      grid-template-columns: 1fr;
    }
  }

  .offer-actions {
    flex-direction: column;
    
    .action-btn {
      width: 100%;
    }
  }

  .pagination-section {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .offer-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .offer-stats {
    flex-direction: column;
    gap: 0.75rem;
  }
}
</style>