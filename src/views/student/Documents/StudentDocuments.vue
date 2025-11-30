<template>
  <StudentLayout>
    <div class="student-documents">
      <!-- Header -->
      <div class="page-header">
        <h1 class="page-title">Mes Documents</h1>
        <p class="page-subtitle">
          Gérez vos documents administratifs et pédagogiques
        </p>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <BaseCard class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <FontAwesomeIcon icon="fa-solid fa-folder" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ documentsStore.documentsCount }}</span>
              <span class="stat-label">Documents total</span>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <FontAwesomeIcon icon="fa-solid fa-clock" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ documentsStore.pendingDocumentsCount }}</span>
              <span class="stat-label">En attente</span>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="stat-card">
          <div class="stat-content">
            <div class="stat-icon approved">
              <FontAwesomeIcon icon="fa-solid fa-check" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ documentsStore.approvedDocumentsCount }}</span>
              <span class="stat-label">Approuvés</span>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="stat-card">
          <div class="stat-content">
            <div class="stat-icon rejected">
              <FontAwesomeIcon icon="fa-solid fa-times" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ documentsStore.rejectedDocumentsCount }}</span>
              <span class="stat-label">Rejetés</span>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Actions Bar -->
      <BaseCard class="actions-section">
        <div class="actions-content">
          <BaseButton 
            @click="showUploadModal = true"
            variant="primary"
          >
            <FontAwesomeIcon icon="fa-solid fa-upload" />
            Téléverser un document
          </BaseButton>
          
          <div class="actions-right">
            <BaseButton 
              @click="refreshDocuments" 
              variant="outline" 
              :loading="documentsStore.loading"
            >
              <FontAwesomeIcon icon="fa-solid fa-refresh" />
              Actualiser
            </BaseButton>
          </div>
        </div>
      </BaseCard>

      <!-- Documents List -->
      <BaseCard class="documents-section">
        <template #header>
          <h2>Mes Documents</h2>
          <SearchFilters
            :show-status-filter="true"
            :show-date-filter="true"
            @filters-change="handleFiltersChange"
          />
        </template>

        <!-- Loading State -->
        <div v-if="documentsStore.loading" class="loading-state">
          <LoadingSpinner />
          <p>Chargement des documents...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="documentsStore.error" class="error-state">
          <div class="error-content">
            <FontAwesomeIcon icon="fa-solid fa-triangle-exclamation" class="error-icon" />
            <h3>Erreur de chargement</h3>
            <p>{{ documentsStore.error }}</p>
            <BaseButton @click="refreshDocuments" variant="primary">
              Réessayer
            </BaseButton>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredDocuments.length === 0" class="empty-state">
          <div class="empty-content">
            <FontAwesomeIcon icon="fa-solid fa-folder-open" class="empty-icon" />
            <h3>Aucun document</h3>
            <p v-if="hasActiveFilters">Aucun document ne correspond à vos critères de recherche.</p>
            <p v-else>Vous n'avez pas encore de documents. Commencez par en téléverser un.</p>
            <BaseButton 
              v-if="!hasActiveFilters"
              @click="showUploadModal = true"
              variant="primary"
            >
              <FontAwesomeIcon icon="fa-solid fa-upload" />
              Téléverser mon premier document
            </BaseButton>
          </div>
        </div>

        <!-- Documents Grid -->
        <div v-else class="documents-grid">
          <BaseCard 
            v-for="document in filteredDocuments" 
            :key="document.id"
            class="document-card"
            :hover="true"
          >
            <div class="document-header">
              <div class="document-icon">
                <FontAwesomeIcon :icon="getDocumentIcon(document.type)" />
              </div>
              <div class="document-info">
                <h3 class="document-title">{{ document.title }}</h3>
                <p class="document-type">{{ getDocumentTypeLabel(document.type) }}</p>
              </div>
              <StatusBadge :status="document.status" />
            </div>

            <div class="document-details">
              <div class="detail-item">
                <FontAwesomeIcon icon="fa-solid fa-calendar" />
                <span>Téléversé le {{ formatDate(document.upload_date) }}</span>
              </div>
              <div class="detail-item">
                <FontAwesomeIcon icon="fa-solid fa-file" />
                <span>{{ getFileSize(document.file_size) }}</span>
              </div>
              <div v-if="document.description" class="document-description">
                <p>{{ document.description }}</p>
              </div>
            </div>

            <div class="document-actions">
              <BaseButton 
                @click="downloadDocument(document)"
                variant="outline"
                size="small"
              >
                <FontAwesomeIcon icon="fa-solid fa-download" />
                Télécharger
              </BaseButton>
              <BaseButton 
                @click="viewDocument(document)"
                variant="outline"
                size="small"
              >
                <FontAwesomeIcon icon="fa-solid fa-eye" />
                Voir
              </BaseButton>
              <BaseButton 
                v-if="document.status === 'rejected' || document.status === 'pending'"
                @click="editDocument(document)"
                variant="outline"
                size="small"
              >
                <FontAwesomeIcon icon="fa-solid fa-edit" />
                Modifier
              </BaseButton>
              <BaseButton 
                @click="deleteDocument(document)"
                variant="ghost"
                size="small"
                class="delete-btn"
              >
                <FontAwesomeIcon icon="fa-solid fa-trash" />
              </BaseButton>
            </div>
          </BaseCard>
        </div>
      </BaseCard>

      <!-- Upload Modal -->
      <BaseModal 
        :show="showUploadModal"
        @close="showUploadModal = false"
        title="Téléverser un document"
        size="medium"
      >
        <FileUploader
          :allowed-types="['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png']"
          :max-size="10"
          @file-selected="handleFileSelected"
        />
        
        <div class="upload-form">
          <BaseInput
            v-model="uploadForm.title"
            label="Titre du document"
            placeholder="Ex: CV, Lettre de motivation..."
            required
          />
          
          <BaseInput
            v-model="uploadForm.type"
            label="Type de document"
            type="select"
            required
          >
            <option value="">Sélectionnez un type</option>
            <option value="cv">CV</option>
            <option value="motivation_letter">Lettre de motivation</option>
            <option value="transcript">Relevé de notes</option>
            <option value="id_card">Carte d'identité</option>
            <option value="insurance">Assurance</option>
            <option value="other">Autre</option>
          </BaseInput>
          
          <BaseInput
            v-model="uploadForm.description"
            label="Description (optionnel)"
            type="textarea"
            placeholder="Description du document..."
            rows="3"
          />
        </div>

        <template #footer>
          <BaseButton @click="showUploadModal = false" variant="outline">
            Annuler
          </BaseButton>
          <BaseButton 
            @click="submitDocument"
            variant="primary"
            :loading="uploading"
            :disabled="!uploadForm.file || !uploadForm.title || !uploadForm.type"
          >
            <FontAwesomeIcon icon="fa-solid fa-upload" />
            Téléverser
          </BaseButton>
        </template>
      </BaseModal>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useDocumentsStore } from '@/stores/documents'
import { useNotifications } from '@/composables/useNotifications'
import { formatDate } from '@/utils/helpers/dateFormatter'
import StudentLayout from '@/layouts/StudentLayout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import SearchFilters from '@/components/shared/SearchFilters.vue'
import FileUploader from '@/components/shared/FileUploader.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'

const documentsStore = useDocumentsStore()
const { showSuccess, showError } = useNotifications()

// Reactive state
const showUploadModal = ref(false)
const uploading = ref(false)
const filters = reactive({
  search: '',
  status: '',
  startDate: '',
  endDate: ''
})

const uploadForm = reactive({
  file: null,
  title: '',
  type: '',
  description: ''
})

// Computed properties
const filteredDocuments = computed(() => {
  let documents = documentsStore.documents

  if (filters.search) {
    const searchLower = filters.search.toLowerCase()
    documents = documents.filter(doc => 
      doc.title.toLowerCase().includes(searchLower) ||
      doc.description?.toLowerCase().includes(searchLower) ||
      doc.type.toLowerCase().includes(searchLower)
    )
  }

  if (filters.status) {
    documents = documents.filter(doc => doc.status === filters.status)
  }

  if (filters.startDate) {
    documents = documents.filter(doc => new Date(doc.upload_date) >= new Date(filters.startDate))
  }

  if (filters.endDate) {
    documents = documents.filter(doc => new Date(doc.upload_date) <= new Date(filters.endDate))
  }

  return documents
})

const hasActiveFilters = computed(() => {
  return Object.values(filters).some(value => value !== '')
})

// Methods
const refreshDocuments = async () => {
  await documentsStore.fetchDocuments()
}

const handleFiltersChange = (newFilters) => {
  Object.assign(filters, newFilters)
}

const handleFileSelected = (file) => {
  uploadForm.file = file
  if (!uploadForm.title) {
    uploadForm.title = file.name.split('.')[0]
  }
}

const submitDocument = async () => {
  if (!uploadForm.file || !uploadForm.title || !uploadForm.type) {
    showError('Veuillez remplir tous les champs obligatoires')
    return
  }

  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', uploadForm.file)
    formData.append('title', uploadForm.title)
    formData.append('type', uploadForm.type)
    if (uploadForm.description) {
      formData.append('description', uploadForm.description)
    }

    await documentsStore.uploadDocument(formData)
    showSuccess('Document téléversé avec succès!')
    showUploadModal.value = false
    resetUploadForm()
  } catch (error) {
    showError(error.message || 'Erreur lors du téléversement du document')
  } finally {
    uploading.value = false
  }
}

const resetUploadForm = () => {
  uploadForm.file = null
  uploadForm.title = ''
  uploadForm.type = ''
  uploadForm.description = ''
}

const downloadDocument = async (document) => {
  try {
    // In a real app, this would download the file
    const link = document.createElement('a')
    link.href = document.path
    link.download = document.title
    link.click()
    showSuccess('Téléchargement démarré')
  } catch (error) {
    showError('Erreur lors du téléchargement')
  }
}

const viewDocument = (document) => {
  // In a real app, this would open the document in a viewer
  window.open(document.path, '_blank')
}

const editDocument = (document) => {
  // Navigate to edit page or open edit modal
  console.log('Edit document:', document.id)
}

const deleteDocument = async (document) => {
  if (confirm('Êtes-vous sûr de vouloir supprimer ce document ?')) {
    try {
      await documentsStore.deleteDocument(document.id)
      showSuccess('Document supprimé avec succès')
    } catch (error) {
      showError('Erreur lors de la suppression du document')
    }
  }
}

const getDocumentIcon = (type) => {
  const icons = {
    cv: 'fa-solid fa-file-user',
    motivation_letter: 'fa-solid fa-file-signature',
    transcript: 'fa-solid fa-file-lines',
    id_card: 'fa-solid fa-id-card',
    insurance: 'fa-solid fa-shield',
    other: 'fa-solid fa-file'
  }
  return icons[type] || 'fa-solid fa-file'
}

const getDocumentTypeLabel = (type) => {
  const labels = {
    cv: 'CV',
    motivation_letter: 'Lettre de motivation',
    transcript: 'Relevé de notes',
    id_card: 'Carte d\'identité',
    insurance: 'Assurance',
    other: 'Autre document'
  }
  return labels[type] || 'Document'
}

const getFileSize = (bytes) => {
  if (!bytes) return 'Taille inconnue'
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
}

// Lifecycle
onMounted(() => {
  refreshDocuments()
})
</script>

<style scoped lang="scss">
@import '@/assets/styles/variables';

.student-documents {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
}

.page-header {
  margin-bottom: 2rem;
  
  .page-title {
    color: $primary-color;
    margin-bottom: 0.5rem;
    font-size: 2rem;
  }
  
  .page-subtitle {
    color: $text-muted;
    font-size: 1.125rem;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  .stat-content {
    display: flex;
    align-items: center;
    gap: 1rem;
    
    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      
      &.total {
        background: lighten($primary-color, 45%);
        color: $primary-color;
      }
      
      &.pending {
        background: lighten($warning-color, 45%);
        color: $warning-color;
      }
      
      &.approved {
        background: lighten($success-color, 45%);
        color: $success-color;
      }
      
      &.rejected {
        background: lighten($error-color, 45%);
        color: $error-color;
      }
    }
    
    .stat-info {
      .stat-value {
        display: block;
        font-size: 2rem;
        font-weight: 700;
        color: $text-color;
        line-height: 1;
      }
      
      .stat-label {
        font-size: 0.875rem;
        color: $text-muted;
      }
    }
  }
}

.actions-section {
  margin-bottom: 2rem;
  
  .actions-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    
    @media (max-width: 768px) {
      flex-direction: column;
      align-items: stretch;
    }
  }
}

.documents-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.document-card {
  .document-header {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 1rem;
    
    .document-icon {
      width: 50px;
      height: 50px;
      background: lighten($primary-color, 45%);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      color: $primary-color;
      flex-shrink: 0;
    }
    
    .document-info {
      flex: 1;
      
      .document-title {
        margin: 0 0 0.25rem 0;
        color: $text-color;
        font-size: 1.125rem;
        font-weight: 600;
      }
      
      .document-type {
        margin: 0;
        color: $text-muted;
        font-size: 0.875rem;
      }
    }
  }
  
  .document-details {
    margin-bottom: 1.5rem;
    
    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
      font-size: 0.875rem;
      color: $text-muted;
      
      svg {
        width: 14px;
        color: $text-muted;
      }
    }
    
    .document-description {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid $border-light;
      
      p {
        margin: 0;
        font-size: 0.875rem;
        color: $text-muted;
        line-height: 1.4;
      }
    }
  }
  
  .document-actions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    
    .delete-btn {
      margin-left: auto;
      color: $error-color;
      
      &:hover {
        background: lighten($error-color, 45%);
      }
    }
  }
}

.upload-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1.5rem;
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

.error-content,
.empty-content {
  .error-icon,
  .empty-icon {
    font-size: 3rem;
    color: $text-muted;
    margin-bottom: 1rem;
  }
  
  h3 {
    color: $text-color;
    margin-bottom: 0.5rem;
  }
}

.error-content {
  .error-icon {
    color: $error-color;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .documents-grid {
    grid-template-columns: 1fr;
  }
  
  .document-actions {
    flex-direction: column;
    
    .delete-btn {
      margin-left: 0;
    }
  }
}
</style>