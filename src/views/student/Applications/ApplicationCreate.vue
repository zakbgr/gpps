 
<template>
  <DefaultLayout>
    <div class="application-create">
      <div class="page-header">
        <BaseButton 
          variant="outline" 
          @click="$router.back()"
          class="back-button"
        >
          <FontAwesomeIcon icon="fa-solid fa-arrow-left" />
          Retour
        </BaseButton>
        
        <h1>Nouvelle Candidature</h1>
        <p v-if="offer">Postuler pour : <strong>{{ offer.title }}</strong></p>
      </div>

      <div class="application-content" v-if="offer">
        <div class="form-section">
          <BaseCard>
            <template #header>
              <h2>Informations sur l'Offre</h2>
            </template>

            <div class="offer-summary">
              <div class="offer-item">
                <label>Hôpital:</label>
                <span>{{ offer.hospital.name }}</span>
              </div>
              <div class="offer-item">
                <label>Service:</label>
                <span>{{ offer.service.name }}</span>
              </div>
              <div class="offer-item">
                <label>Spécialité:</label>
                <span>{{ offer.specialty }}</span>
              </div>
              <div class="offer-item">
                <label>Période:</label>
                <span>{{ formatDateRange(offer.start_date, offer.end_date) }}</span>
              </div>
              <div class="offer-item">
                <label>Date limite:</label>
                <span>{{ formatDate(offer.application_deadline) }}</span>
              </div>
            </div>
          </BaseCard>
        </div>

        <BaseCard>
          <template #header>
            <h2>Formulaire de Candidature</h2>
          </template>

          <form @submit.prevent="submitApplication">
            <div class="form-section">
              <h3>Lettre de Motivation</h3>
              <BaseInput
                v-model="form.motivation_letter"
                label="Lettre de motivation *"
                type="textarea"
                :rows="8"
                placeholder="Rédigez votre lettre de motivation en expliquant votre intérêt pour ce stage, vos compétences et vos objectifs d'apprentissage..."
                :error="errors.motivation_letter"
                @blur="validateField('motivation_letter')"
                required
              />
              <div class="char-count">
                {{ form.motivation_letter.length }} / 2000 caractères
              </div>
            </div>

            <div class="form-section">
              <h3>Documents à Joindre</h3>
              
              <FileUploader
                title="Curriculum Vitae (CV)"
                subtitle="Format PDF uniquement, maximum 5MB"
                :multiple="false"
                accept=".pdf"
                :max-size="5"
                :allowed-types="['application/pdf']"
                @files-selected="handleCVSelection"
                @error="handleUploadError"
              />

              <FileUploader
                title="Lettre de Motivation"
                subtitle="Format PDF uniquement, maximum 2MB"
                :multiple="false"
                accept=".pdf"
                :max-size="2"
                :allowed-types="['application/pdf']"
                @files-selected="handleCoverLetterSelection"
                @error="handleUploadError"
              />

              <div class="uploaded-files" v-if="uploadedFiles.length > 0">
                <h4>Fichiers téléversés:</h4>
                <div class="file-list">
                  <div 
                    v-for="file in uploadedFiles" 
                    :key="file.name"
                    class="file-item"
                  >
                    <FontAwesomeIcon icon="fa-solid fa-file-pdf" />
                    <span class="file-name">{{ file.name }}</span>
                    <span class="file-size">({{ formatFileSize(file.size) }})</span>
                    <button 
                      class="remove-file"
                      @click="removeFile(file)"
                    >
                      <FontAwesomeIcon icon="fa-solid fa-times" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="form-section">
              <h3>Disponibilités et Préférences</h3>
              
              <BaseInput
                v-model="form.preferred_start_date"
                label="Date de début préférée *"
                type="date"
                :error="errors.preferred_start_date"
                @blur="validateField('preferred_start_date')"
                required
              />

              <BaseInput
                v-model="form.preferred_end_date"
                label="Date de fin préférée *"
                type="date"
                :error="errors.preferred_end_date"
                @blur="validateField('preferred_end_date')"
                required
              />

              <BaseInput
                v-model="form.constraints"
                label="Contraintes particulières"
                type="textarea"
                :rows="3"
                placeholder="Indiquez vos contraintes de disponibilité (ex: cours, examens, autres engagements)..."
                :error="errors.constraints"
              />
              <div class="char-count">
                {{ form.constraints.length }} / 500 caractères
              </div>
            </div>

            <div class="form-section">
              <h3>Disponibilités Hebdomadaires</h3>
              <div class="availability-grid">
                <div 
                  v-for="day in availabilityDays" 
                  :key="day.key"
                  class="availability-day"
                >
                  <label class="day-checkbox">
                    <input
                      type="checkbox"
                      v-model="form.availability[day.key]"
                      class="checkbox-input"
                    />
                    <span class="checkbox-label">{{ day.label }}</span>
                  </label>
                </div>
              </div>
            </div>

            <div class="form-actions">
              <BaseButton 
                type="button" 
                variant="outline"
                @click="$router.back()"
              >
                Annuler
              </BaseButton>
              
              <BaseButton 
                type="submit" 
                variant="medical"
                :loading="submitting"
                :disabled="!formIsValid"
              >
                <FontAwesomeIcon icon="fa-solid fa-paper-plane" />
                Soumettre la candidature
              </BaseButton>
            </div>
          </form>
        </BaseCard>
      </div>

      <div v-else-if="loading" class="loading-state">
        <LoadingSpinner size="large" />
        <p>Chargement de l'offre...</p>
      </div>

      <div v-else class="error-state">
        <FontAwesomeIcon icon="fa-solid fa-exclamation-triangle" class="error-icon" />
        <h3>Offre non trouvée</h3>
        <p>Impossible de charger les détails de l'offre.</p>
        <BaseButton 
          variant="medical"
          @click="$router.push('/student/offers')"
        >
          Retour aux offres
        </BaseButton>
      </div>
    </div>
  </DefaultLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOffersStore } from '@/stores/offers'
import { useApplicationsStore } from '@/stores/applications'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import FileUploader from '@/components/shared/FileUploader.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import { formatDate, formatDateRange } from '@/utils/helpers/dateFormatter'
import { formatFileSize } from '@/utils/helpers/fileValidator'
import { useNotifications } from '@/composables/useNotifications'
import { useForm } from '@/composables/useForm'

const route = useRoute()
const router = useRouter()
const offersStore = useOffersStore()
const applicationsStore = useApplicationsStore()
const { showSuccess, showError } = useNotifications()

const loading = ref(false)
const submitting = ref(false)
const offer = ref(null)

const availabilityDays = [
  { key: 'monday', label: 'Lundi' },
  { key: 'tuesday', label: 'Mardi' },
  { key: 'wednesday', label: 'Mercredi' },
  { key: 'thursday', label: 'Jeudi' },
  { key: 'friday', label: 'Vendredi' },
  { key: 'saturday', label: 'Samedi' },
  { key: 'sunday', label: 'Dimanche' }
]

const { form, errors, validateField, reset: resetForm } = useForm({
  motivation_letter: '',
  preferred_start_date: '',
  preferred_end_date: '',
  constraints: '',
  availability: {
    monday: true,
    tuesday: true,
    wednesday: true,
    thursday: true,
    friday: true,
    saturday: false,
    sunday: false
  }
})

const uploadedFiles = ref([])

const formIsValid = computed(() => {
  return form.motivation_letter.length >= 100 &&
         form.motivation_letter.length <= 2000 &&
         form.preferred_start_date &&
         form.preferred_end_date &&
         uploadedFiles.value.length >= 2 // CV + Cover letter
})

onMounted(async () => {
  await loadOffer()
})

const loadOffer = async () => {
  loading.value = true
  try {
    const offerId = route.params.offerId
    offer.value = await offersStore.fetchOfferById(offerId)
    
    // Set default dates based on offer
    form.preferred_start_date = offer.value.start_date
    form.preferred_end_date = offer.value.end_date
  } catch (error) {
    showError('Erreur lors du chargement de l\'offre')
    console.error('Error loading offer:', error)
  } finally {
    loading.value = false
  }
}

const handleCVSelection = (file) => {
  const existingCV = uploadedFiles.value.find(f => f.type === 'cv')
  if (existingCV) {
    removeFile(existingCV)
  }
  uploadedFiles.value.push({ ...file, type: 'cv' })
}

const handleCoverLetterSelection = (file) => {
  const existingCL = uploadedFiles.value.find(f => f.type === 'cover_letter')
  if (existingCL) {
    removeFile(existingCL)
  }
  uploadedFiles.value.push({ ...file, type: 'cover_letter' })
}

const handleUploadError = (error) => {
  showError(error)
}

const removeFile = (file) => {
  const index = uploadedFiles.value.indexOf(file)
  if (index > -1) {
    uploadedFiles.value.splice(index, 1)
  }
}

const submitApplication = async () => {
  if (!formIsValid.value) {
    showError('Veuillez compléter tous les champs obligatoires')
    return
  }

  submitting.value = true
  try {
    const applicationData = {
      offer_id: offer.value.id,
      motivation_letter: form.motivation_letter,
      preferred_start_date: form.preferred_start_date,
      preferred_end_date: form.preferred_end_date,
      constraints: form.constraints,
      availability: form.availability,
      documents: uploadedFiles.value
    }

    await applicationsStore.createApplication(applicationData)
    
    showSuccess('Candidature soumise avec succès !')
    router.push('/student/applications')
  } catch (error) {
    showError('Erreur lors de la soumission de la candidature')
    console.error('Error submitting application:', error)
  } finally {
    submitting.value = false
  }
}
</script>

<style lang="scss" scoped>
.application-create {
  padding: var(--spacing-lg) 0;
}

.page-header {
  margin-bottom: var(--spacing-xl);
  
  .back-button {
    margin-bottom: var(--spacing-md);
  }
  
  h1 {
    color: var(--medical);
    margin-bottom: var(--spacing-sm);
  }
  
  p {
    color: var(--text-light);
    font-size: var(--font-size-lg);
    margin: 0;
  }
}

.application-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.offer-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--spacing-md);
  
  .offer-item {
    display: flex;
    flex-direction: column;
    
    label {
      font-weight: var(--font-weight-semibold);
      color: var(--text);
      margin-bottom: var(--spacing-xs);
    }
    
    span {
      color: var(--text-light);
    }
  }
}

.form-section {
  margin-bottom: var(--spacing-xl);
  
  h3 {
    color: var(--medical);
    margin-bottom: var(--spacing-lg);
    padding-bottom: var(--spacing-sm);
    border-bottom: 2px solid var(--medical);
  }
}

.char-count {
  text-align: right;
  font-size: var(--font-size-sm);
  color: var(--text-light);
  margin-top: var(--spacing-xs);
}

.availability-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--spacing-md);
}

.availability-day {
  .day-checkbox {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    cursor: pointer;
    
    .checkbox-input {
      width: 18px;
      height: 18px;
    }
    
    .checkbox-label {
      color: var(--text);
      font-weight: var(--font-weight-medium);
    }
  }
}

.uploaded-files {
  margin-top: var(--spacing-lg);
  
  h4 {
    color: var(--text);
    margin-bottom: var(--spacing-md);
  }
}

.file-list {
  .file-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm);
    background: var(--gray-100);
    border-radius: var(--border-radius);
    margin-bottom: var(--spacing-sm);
    
    &:last-child {
      margin-bottom: 0;
    }
    
    svg {
      color: var(--danger);
    }
    
    .file-name {
      flex: 1;
      font-weight: var(--font-weight-medium);
    }
    
    .file-size {
      color: var(--text-light);
      font-size: var(--font-size-sm);
    }
    
    .remove-file {
      background: none;
      border: none;
      color: var(--danger);
      cursor: pointer;
      padding: var(--spacing-xs);
      border-radius: var(--border-radius);
      
      &:hover {
        background: var(--gray-200);
      }
    }
  }
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-md);
  margin-top: var(--spacing-xl);
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border);
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
}

.loading-state,
.error-state {
  text-align: center;
  padding: var(--spacing-xxl);
  
  .error-icon {
    font-size: 4rem;
    color: var(--danger);
    margin-bottom: var(--spacing-lg);
  }
  
  h3 {
    color: var(--text);
    margin-bottom: var(--spacing-sm);
  }
  
  p {
    color: var(--text-light);
    margin-bottom: var(--spacing-lg);
  }
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
}
</style>