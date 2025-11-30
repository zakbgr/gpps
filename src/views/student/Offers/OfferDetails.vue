<template>
  <StudentLayout>
    <div class="offer-details">
      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <LoadingSpinner size="large" />
        <p>Chargement des détails de l'offre...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-state">
        <BaseCard>
          <div class="error-content">
            <div class="error-icon">⚠️</div>
            <h3>Erreur de chargement</h3>
            <p>{{ error }}</p>
            <div class="error-actions">
              <BaseButton @click="loadOfferDetails" variant="primary">
                Réessayer
              </BaseButton>
              <BaseButton @click="$router.back()" variant="outline">
                Retour aux offres
              </BaseButton>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Offer Details -->
      <div v-else-if="offer" class="offer-content">
        <!-- Header Section -->
        <BaseCard class="offer-header-section">
          <div class="header-content">
            <div class="header-main">
              <div class="breadcrumb">
                <BaseButton 
                  @click="$router.push({ name: 'student-offers' })" 
                  variant="ghost" 
                  size="small"
                >
                  <FontAwesomeIcon icon="fa-solid fa-arrow-left" />
                  Retour aux offres
                </BaseButton>
              </div>
              
              <div class="title-section">
                <h1 class="offer-title">{{ offer.title }}</h1>
                <div class="offer-meta">
                  <StatusBadge :status="getOfferStatus(offer)" />
                  <span class="publication-date">
                    Publiée le {{ formatDate(offer.publication_date) }}
                  </span>
                </div>
              </div>
            </div>

            <div class="header-actions">
              <BaseButton 
                v-if="!hasApplied && getOfferStatus(offer) === 'active'"
                @click="applyToOffer"
                variant="primary"
                size="large"
                :loading="applying"
                :disabled="!canApply"
              >
                <FontAwesomeIcon icon="fa-solid fa-paper-plane" />
                Postuler à cette offre
              </BaseButton>
              
              <div v-else-if="hasApplied" class="application-status">
                <span class="applied-badge">
                  <FontAwesomeIcon icon="fa-solid fa-check" />
                  Candidature déjà envoyée
                </span>
                <BaseButton 
                  @click="viewApplication"
                  variant="outline"
                  size="small"
                >
                  Voir ma candidature
                </BaseButton>
              </div>
              
              <div v-else class="status-message">
                <span :class="getStatusBadgeClass(offer)">
                  {{ getStatusMessage(offer) }}
                </span>
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Main Content -->
        <div class="offer-main-content">
          <!-- Left Column - Offer Details -->
          <div class="left-column">
            <!-- Description Section -->
            <BaseCard class="description-section">
              <template #header>
                <h2>
                  <FontAwesomeIcon icon="fa-solid fa-file-lines" />
                  Description du stage
                </h2>
              </template>
              <div class="description-content">
                <p>{{ offer.description || 'Aucune description disponible.' }}</p>
              </div>
            </BaseCard>

            <!-- Requirements Section -->
            <BaseCard class="requirements-section" v-if="hasRequirements">
              <template #header>
                <h2>
                  <FontAwesomeIcon icon="fa-solid fa-list-check" />
                  Prérequis et Compétences
                </h2>
              </template>
              <div class="requirements-content">
                <div class="requirement-item" v-for="(req, index) in requirements" :key="index">
                  <FontAwesomeIcon icon="fa-solid fa-circle-check" class="requirement-icon" />
                  <span>{{ req }}</span>
                </div>
              </div>
            </BaseCard>

            <!-- Schedule Section -->
            <BaseCard class="schedule-section">
              <template #header>
                <h2>
                  <FontAwesomeIcon icon="fa-solid fa-calendar-days" />
                  Planning et Horaires
                </h2>
              </template>
              <div class="schedule-content">
                <div class="schedule-grid">
                  <div class="schedule-item">
                    <FontAwesomeIcon icon="fa-solid fa-calendar" class="schedule-icon" />
                    <div class="schedule-info">
                      <span class="schedule-label">Période du stage</span>
                      <span class="schedule-value">
                        {{ formatDate(offer.start_date) }} - {{ formatDate(offer.end_date) }}
                      </span>
                    </div>
                  </div>
                  <div class="schedule-item">
                    <FontAwesomeIcon icon="fa-solid fa-clock" class="schedule-icon" />
                    <div class="schedule-info">
                      <span class="schedule-label">Durée totale</span>
                      <span class="schedule-value">{{ calculateDuration(offer) }} jours</span>
                    </div>
                  </div>
                  <div class="schedule-item">
                    <FontAwesomeIcon icon="fa-solid fa-user-clock" class="schedule-icon" />
                    <div class="schedule-info">
                      <span class="schedule-label">Horaires quotidiens</span>
                      <span class="schedule-value">8h00 - 16h00</span>
                    </div>
                  </div>
                </div>
              </div>
            </BaseCard>
          </div>

          <!-- Right Column - Organization Info & Stats -->
          <div class="right-column">
            <!-- Organization Info -->
            <BaseCard class="organization-section">
              <template #header>
                <h2>
                  <FontAwesomeIcon icon="fa-solid fa-hospital" />
                  Établissement d'accueil
                </h2>
              </template>
              <div class="organization-content">
                <div class="org-details">
                  <div class="org-item">
                    <FontAwesomeIcon icon="fa-solid fa-building" class="org-icon" />
                    <div class="org-info">
                      <span class="org-label">Établissement</span>
                      <span class="org-value">{{ offer.establishment?.name }}</span>
                    </div>
                  </div>
                  <div class="org-item">
                    <FontAwesomeIcon icon="fa-solid fa-map-location-dot" class="org-icon" />
                    <div class="org-info">
                      <span class="org-label">Adresse</span>
                      <span class="org-value">{{ offer.establishment?.address }}, {{ offer.establishment?.city }}</span>
                    </div>
                  </div>
                  <div class="org-item">
                    <FontAwesomeIcon icon="fa-solid fa-phone" class="org-icon" />
                    <div class="org-info">
                      <span class="org-label">Téléphone</span>
                      <span class="org-value">{{ offer.establishment?.telephone }}</span>
                    </div>
                  </div>
                  <div class="org-item">
                    <FontAwesomeIcon icon="fa-solid fa-envelope" class="org-icon" />
                    <div class="org-info">
                      <span class="org-label">Email</span>
                      <span class="org-value">{{ offer.establishment?.email }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </BaseCard>

            <!-- Service Info -->
            <BaseCard class="service-section">
              <template #header>
                <h2>
                  <FontAwesomeIcon icon="fa-solid fa-stethoscope" />
                  Service Hospitalier
                </h2>
              </template>
              <div class="service-content">
                <div class="service-details">
                  <div class="service-item">
                    <FontAwesomeIcon icon="fa-solid fa-door-open" class="service-icon" />
                    <div class="service-info">
                      <span class="service-label">Service</span>
                      <span class="service-value">{{ offer.service?.name }}</span>
                    </div>
                  </div>
                  <div class="service-item">
                    <FontAwesomeIcon icon="fa-solid fa-users" class="service-icon" />
                    <div class="service-info">
                      <span class="service-label">Capacité d'accueil</span>
                      <span class="service-value">{{ offer.service?.capacity }} stagiaires</span>
                    </div>
                  </div>
                  <div class="service-item">
                    <FontAwesomeIcon icon="fa-solid fa-user-doctor" class="service-icon" />
                    <div class="service-info">
                      <span class="service-label">Encadrants disponibles</span>
                      <span class="service-value">{{ supervisors.length }} médecin(s)</span>
                    </div>
                  </div>
                </div>
                <div class="service-description" v-if="offer.service?.description">
                  <p>{{ offer.service.description }}</p>
                </div>
              </div>
            </BaseCard>

            <!-- Statistics -->
            <BaseCard class="stats-section">
              <template #header>
                <h2>
                  <FontAwesomeIcon icon="fa-solid fa-chart-bar" />
                  Statistiques
                </h2>
              </template>
              <div class="stats-content">
                <div class="stats-grid">
                  <div class="stat-item">
                    <div class="stat-icon">
                      <FontAwesomeIcon icon="fa-solid fa-user-group" />
                    </div>
                    <div class="stat-info">
                      <span class="stat-value">{{ offer.number_of_positions }}</span>
                      <span class="stat-label">Places disponibles</span>
                    </div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-icon">
                      <FontAwesomeIcon icon="fa-solid fa-file-pen" />
                    </div>
                    <div class="stat-info">
                      <span class="stat-value">{{ offer.application_count || 0 }}</span>
                      <span class="stat-label">Candidatures reçues</span>
                    </div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-icon">
                      <FontAwesomeIcon icon="fa-solid fa-calendar-check" />
                    </div>
                    <div class="stat-info">
                      <span class="stat-value">{{ calculateDuration(offer) }}</span>
                      <span class="stat-label">Jours de stage</span>
                    </div>
                  </div>
                </div>
              </div>
            </BaseCard>

            <!-- Quick Actions -->
            <BaseCard class="actions-section">
              <template #header>
                <h2>Actions rapides</h2>
              </template>
              <div class="actions-content">
                <BaseButton 
                  @click="downloadOfferPDF"
                  variant="outline"
                  class="action-btn"
                  block
                >
                  <FontAwesomeIcon icon="fa-solid fa-download" />
                  Télécharger en PDF
                </BaseButton>
                <BaseButton 
                  @click="shareOffer"
                  variant="outline"
                  class="action-btn"
                  block
                >
                  <FontAwesomeIcon icon="fa-solid fa-share-nodes" />
                  Partager cette offre
                </BaseButton>
                <BaseButton 
                  v-if="!hasApplied && getOfferStatus(offer) === 'active'"
                  @click="applyToOffer"
                  variant="primary"
                  class="action-btn"
                  block
                  :loading="applying"
                  :disabled="!canApply"
                >
                  <FontAwesomeIcon icon="fa-solid fa-paper-plane" />
                  Postuler maintenant
                </BaseButton>
              </div>
            </BaseCard>
          </div>
        </div>
      </div>

      <!-- Not Found State -->
      <div v-else class="not-found-state">
        <BaseCard>
          <div class="not-found-content">
            <div class="not-found-icon">🔍</div>
            <h3>Offre non trouvée</h3>
            <p>L'offre de stage que vous recherchez n'existe pas ou a été supprimée.</p>
            <BaseButton 
              @click="$router.push({ name: 'student-offers' })" 
              variant="primary"
            >
              Retour aux offres
            </BaseButton>
          </div>
        </BaseCard>
      </div>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useAuthStore } from '@/stores/auth'
import { useInternshipAnnouncementsStore } from '@/stores/internshipAnnouncements'
import { useApplicationsStore } from '@/stores/applications'
import { useNotifications } from '@/composables/useNotifications'
import { formatDate } from '@/utils/helpers/dateFormatter'
import StudentLayout from '@/layouts/StudentLayout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const announcementsStore = useInternshipAnnouncementsStore()
const applicationsStore = useApplicationsStore()
const { showSuccess, showError, showInfo } = useNotifications()

// Reactive data
const loading = ref(true)
const error = ref('')
const applying = ref(false)
const offer = ref(null)
const supervisors = ref([])

// Computed properties
const hasApplied = computed(() => {
  if (!offer.value) return false
  return applicationsStore.applications.some(app => 
    app.internship_announcement?.id === offer.value.id || 
    app.internship_announcement === offer.value.id
  )
})

const canApply = computed(() => {
  if (!offer.value) return false
  const status = getOfferStatus(offer.value)
  return status === 'active' && 
         offer.value.number_of_positions > (offer.value.application_count || 0) &&
         !hasApplied.value
})

const hasRequirements = computed(() => {
  return requirements.value.length > 0
})

const requirements = computed(() => {
  // Extract requirements from offer description or use default ones
  const defaultRequirements = [
    'Être étudiant en médecine',
    'Avoir validé les années pré-cliniques',
    'Motivation pour la spécialité',
    'Capacité de travail en équipe'
  ]
  return defaultRequirements
})

// Methods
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
    active: 'Disponible pour candidature',
    upcoming: 'Bientôt disponible',
    closed: 'Candidatures clôturées',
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

const loadOfferDetails = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const offerId = route.params.id
    
    // Fetch offer details
    offer.value = await announcementsStore.fetchAnnouncementById(offerId)
    
    if (!offer.value) {
      throw new Error('Offre non trouvée')
    }
    
    // Fetch user applications to check if already applied
    await applicationsStore.fetchApplications()
    
    // Simulate fetching supervisors (in a real app, this would be an API call)
    supervisors.value = [
      { id: 1, name: 'Dr. Smith', specialty: 'Cardiologie' },
      { id: 2, name: 'Dr. Johnson', specialty: 'Cardiologie' }
    ]
    
  } catch (err) {
    error.value = err.message || 'Erreur lors du chargement des détails de l\'offre'
    console.error('Error loading offer details:', err)
  } finally {
    loading.value = false
  }
}

const applyToOffer = async () => {
  if (!offer.value) return
  
  applying.value = true
  try {
    await applicationsStore.createApplication({
      internship_announcement: offer.value.id,
      student: authStore.user.id
    })
    
    showSuccess('Candidature envoyée avec succès!')
    
    // Refresh offer to update application count
    await loadOfferDetails()
    
  } catch (err) {
    showError(err.message || 'Erreur lors de la candidature')
  } finally {
    applying.value = false
  }
}

const viewApplication = () => {
  const application = applicationsStore.applications.find(app => 
    app.internship_announcement?.id === offer.value.id || 
    app.internship_announcement === offer.value.id
  )
  
  if (application) {
    router.push({ 
      name: 'student-application-details', 
      params: { id: application.id } 
    })
  }
}

const downloadOfferPDF = () => {
  showInfo('Fonctionnalité de téléchargement PDF à venir')
  // In a real implementation, this would generate and download a PDF
}

const shareOffer = () => {
  if (navigator.share) {
    navigator.share({
      title: offer.value.title,
      text: offer.value.description,
      url: window.location.href
    })
  } else {
    // Fallback: copy to clipboard
    navigator.clipboard.writeText(window.location.href)
    showSuccess('Lien copié dans le presse-papier')
  }
}

// Lifecycle
onMounted(() => {
  loadOfferDetails()
})
</script>

<style scoped lang="scss">
@import '@/assets/styles/variables';

.offer-details {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
}

.loading-state,
.error-state,
.not-found-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 50vh;
  text-align: center;
  
  p {
    color: $text-muted;
    margin-top: 1rem;
  }
}

.error-content,
.not-found-content {
  padding: 3rem 2rem;
  text-align: center;

  .error-icon,
  .not-found-icon {
    font-size: 4rem;
    margin-bottom: 1.5rem;
  }

  h3 {
    color: $error-color;
    margin-bottom: 1rem;
  }

  .error-actions {
    display: flex;
    gap: 1rem;
    justify-content: center;
    margin-top: 2rem;
    
    @media (max-width: 768px) {
      flex-direction: column;
    }
  }
}

.not-found-content {
  h3 {
    color: $text-color;
  }
}

.offer-content {
  .offer-header-section {
    margin-bottom: 2rem;

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 2rem;

      @media (max-width: 768px) {
        flex-direction: column;
        gap: 1.5rem;
      }

      .header-main {
        flex: 1;

        .breadcrumb {
          margin-bottom: 1rem;
        }

        .title-section {
          .offer-title {
            color: $primary-color;
            font-size: 2rem;
            font-weight: 700;
            margin: 0 0 1rem 0;
            line-height: 1.2;

            @media (max-width: 768px) {
              font-size: 1.5rem;
            }
          }

          .offer-meta {
            display: flex;
            align-items: center;
            gap: 1rem;
            flex-wrap: wrap;

            .publication-date {
              color: $text-muted;
              font-size: 0.875rem;
            }
          }
        }
      }

      .header-actions {
        .application-status {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          align-items: center;

          .applied-badge {
            color: $success-color;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.75rem 1.5rem;
            background: lighten($success-color, 45%);
            border-radius: 6px;
          }
        }

        .status-message {
          .status-active {
            color: $success-color;
            font-weight: 600;
            font-size: 1.125rem;
          }

          .status-upcoming {
            color: $warning-color;
            font-weight: 600;
            font-size: 1.125rem;
          }

          .status-closed {
            color: $error-color;
            font-weight: 600;
            font-size: 1.125rem;
          }

          .status-unknown {
            color: $text-muted;
            font-weight: 600;
            font-size: 1.125rem;
          }
        }
      }
    }
  }
}

.offer-main-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}

.left-column,
.right-column {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

// Section Styles
.description-section,
.requirements-section,
.schedule-section,
.organization-section,
.service-section,
.stats-section,
.actions-section {
  h2 {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: $primary-color;
    font-size: 1.25rem;
    margin: 0;

    svg {
      color: $primary-color;
    }
  }
}

.description-content {
  p {
    color: $text-color;
    line-height: 1.6;
    margin: 0;
    font-size: 0.95rem;
  }
}

.requirements-content {
  .requirement-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem 0;
    
    .requirement-icon {
      color: $success-color;
      font-size: 0.875rem;
    }

    span {
      color: $text-color;
    }
  }
}

.schedule-content {
  .schedule-grid {
    display: grid;
    gap: 1rem;

    .schedule-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: $background-light;
      border-radius: 6px;

      .schedule-icon {
        color: $primary-color;
        font-size: 1.125rem;
        width: 20px;
      }

      .schedule-info {
        display: flex;
        flex-direction: column;

        .schedule-label {
          font-size: 0.75rem;
          color: $text-muted;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .schedule-value {
          font-size: 0.95rem;
          color: $text-color;
          font-weight: 600;
        }
      }
    }
  }
}

.organization-content,
.service-content {
  .org-details,
  .service-details {
    display: flex;
    flex-direction: column;
    gap: 1rem;

    .org-item,
    .service-item {
      display: flex;
      align-items: center;
      gap: 1rem;

      .org-icon,
      .service-icon {
        color: $primary-color;
        font-size: 1rem;
        width: 16px;
      }

      .org-info,
      .service-info {
        display: flex;
        flex-direction: column;

        .org-label,
        .service-label {
          font-size: 0.75rem;
          color: $text-muted;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .org-value,
        .service-value {
          font-size: 0.875rem;
          color: $text-color;
          font-weight: 600;
        }
      }
    }
  }

  .service-description {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid $border-color;

    p {
      color: $text-muted;
      font-size: 0.875rem;
      line-height: 1.5;
      margin: 0;
    }
  }
}

.stats-content {
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;

    @media (max-width: 480px) {
      grid-template-columns: 1fr;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 1rem;

      .stat-icon {
        width: 3rem;
        height: 3rem;
        background: lighten($primary-color, 45%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 0.75rem;

        svg {
          color: $primary-color;
          font-size: 1.25rem;
        }
      }

      .stat-info {
        .stat-value {
          display: block;
          font-size: 1.5rem;
          font-weight: 700;
          color: $primary-color;
          line-height: 1;
          margin-bottom: 0.25rem;
        }

        .stat-label {
          font-size: 0.75rem;
          color: $text-muted;
          font-weight: 500;
        }
      }
    }
  }
}

.actions-content {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;

  .action-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }
}

// Responsive Design
@media (max-width: 768px) {
  .offer-details {
    padding: 1rem;
  }

  .offer-header-section {
    .header-content {
      .header-actions {
        width: 100%;
        
        .application-status {
          align-items: stretch;
        }
      }
    }
  }

  .schedule-content {
    .schedule-grid {
      .schedule-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
        text-align: left;
      }
    }
  }
}

@media (max-width: 480px) {
  .offer-main-content {
    gap: 1rem;
  }

  .left-column,
  .right-column {
    gap: 1rem;
  }
}
</style>