<template>
  <div class="student-profile">
    <div class="page-header">
      <h1>Mon profil</h1>
      <p>Gérez vos informations personnelles et votre compte</p>
    </div>

    <div class="profile-content">
      <div class="main-section">
        <BaseCard class="personal-info">
          <div class="section-header">
            <h2>Informations personnelles</h2>
            <BaseButton 
              @click="editMode.personal = !editMode.personal" 
              variant="outline" 
              size="small"
            >
              {{ editMode.personal ? 'Annuler' : 'Modifier' }}
            </BaseButton>
          </div>

          <div class="info-grid">
            <BaseInput
              label="Nom"
              v-model="profileForm.name"
              :disabled="!editMode.personal"
              :error="errors.name"
            />
            <BaseInput
              label="Prénom"
              v-model="profileForm.prenom"
              :disabled="!editMode.personal"
              :error="errors.prenom"
            />
            <BaseInput
              label="Date de naissance"
              type="date"
              v-model="profileForm.date_of_birth"
              :disabled="!editMode.personal"
              :error="errors.date_of_birth"
            />
            <BaseInput
              label="Lieu de naissance"
              v-model="profileForm.place_of_birth"
              :disabled="!editMode.personal"
              :error="errors.place_of_birth"
            />
            <BaseInput
              label="Adresse"
              v-model="profileForm.address"
              :disabled="!editMode.personal"
              :error="errors.address"
            />
            <BaseInput
              label="Téléphone"
              v-model="profileForm.telephone"
              :disabled="!editMode.personal"
              :error="errors.telephone"
            />
            <BaseInput
              label="Email"
              type="email"
              v-model="profileForm.email"
              :disabled="!editMode.personal"
              :error="errors.email"
            />
          </div>

          <div v-if="editMode.personal" class="form-actions">
            <BaseButton @click="savePersonalInfo" variant="medical" :loading="saving.personal">
              Enregistrer
            </BaseButton>
          </div>
        </BaseCard>

        <BaseCard class="academic-info">
          <h2>Informations académiques</h2>
          <div class="academic-details">
            <div class="detail-item">
              <span class="label">Numéro d'étudiant:</span>
              <span class="value">{{ studentInfo.student_number || 'Non défini' }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Date d'inscription:</span>
              <span class="value">{{ formatDate(studentInfo.date_of_enrollment) }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Statut:</span>
              <span class="value">
                <StatusBadge :status="studentInfo.actif_status ? 'active' : 'inactive'" />
              </span>
            </div>
            <div class="detail-item">
              <span class="label">Faculté:</span>
              <span class="value">{{ studentInfo.faculty || 'Non spécifié' }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Année d'étude:</span>
              <span class="value">{{ studentInfo.study_year || 'Non spécifié' }}</span>
            </div>
          </div>
        </BaseCard>
      </div>

      <div class="sidebar">
        <BaseCard class="quick-stats">
          <h3>Statistiques</h3>
          <div class="stats-list">
            <div class="stat-item">
              <span class="stat-label">Candidatures</span>
              <span class="stat-value">{{ stats.applications || 0 }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Stages effectués</span>
              <span class="stat-value">{{ stats.internships || 0 }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Évaluations</span>
              <span class="stat-value">{{ stats.evaluations || 0 }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Documents</span>
              <span class="stat-value">{{ stats.documents || 0 }}</span>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="account-actions">
          <h3>Actions du compte</h3>
          <div class="actions-list">
            <BaseButton variant="outline" block @click="changePassword">
              Changer le mot de passe
            </BaseButton>
            <BaseButton variant="outline" block @click="manageDocuments">
              Gérer mes documents
            </BaseButton>
            <BaseButton variant="outline" block @click="downloadData">
              Télécharger mes données
            </BaseButton>
          </div>
        </BaseCard>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { studentsAPI, reportsAPI } from '@/utils/api/services'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'

const router = useRouter()
const authStore = useAuthStore()

const editMode = reactive({
  personal: false
})

const saving = reactive({
  personal: false
})

const profileForm = reactive({
  name: '',
  prenom: '',
  date_of_birth: '',
  place_of_birth: '',
  address: '',
  telephone: '',
  email: ''
})

const errors = reactive({
  name: '',
  prenom: '',
  date_of_birth: '',
  place_of_birth: '',
  address: '',
  telephone: '',
  email: ''
})

const studentInfo = ref({})
const stats = ref({})

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR')
}

const validateForm = () => {
  let isValid = true
  
  // Reset errors
  Object.keys(errors).forEach(key => errors[key] = '')
  
  // Basic validation
  if (!profileForm.name.trim()) {
    errors.name = 'Le nom est requis'
    isValid = false
  }
  
  if (!profileForm.prenom.trim()) {
    errors.prenom = 'Le prénom est requis'
    isValid = false
  }
  
  if (!profileForm.email.trim()) {
    errors.email = `L'email est requis`
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) {
    errors.email = `Format d'email invalide`
    isValid = false
  }
  
  return isValid
}

const savePersonalInfo = async () => {
  if (!validateForm()) return
  
  saving.personal = true
  try {
    await studentsAPI.updateStudentProfile(profileForm)
    
    // Update auth store user data
    authStore.user = { ...authStore.user, ...profileForm }
    
    editMode.personal = false
  } catch (error) {
    console.error('Error saving profile:', error)
    
    // Handle Django validation errors
    if (error.response?.data) {
      const data = error.response.data
      Object.keys(data).forEach(field => {
        if (errors[field] !== undefined) {
          errors[field] = Array.isArray(data[field]) ? data[field][0] : data[field]
        }
      })
    } else {
      alert('Erreur lors de la sauvegarde: ' + (error.djangoMessage || error.message))
    }
  } finally {
    saving.personal = false
  }
}

const changePassword = () => {
  router.push('/change-password')
}

const manageDocuments = () => {
  router.push({ name: 'student-documents' })
}

const downloadData = async () => {
  try {
    // This would typically generate and download a PDF or CSV
    console.log('Downloading user data...')
    alert('Fonctionnalité de téléchargement en cours de développement')
  } catch (error) {
    console.error('Error downloading data:', error)
    alert('Erreur lors du téléchargement: ' + (error.djangoMessage || error.message))
  }
}

const loadProfileData = async () => {
  try {
    // Load student profile
    const profileResponse = await studentsAPI.getStudentProfile()
    const profileData = profileResponse.data
    
    // Update form with current data
    Object.keys(profileForm).forEach(key => {
      if (profileData[key] !== undefined) {
        profileForm[key] = profileData[key]
      }
    })
    
    // Load student info
    studentInfo.value = profileData
    
    // Load stats
    const statsResponse = await reportsAPI.getStatistics()
    stats.value = statsResponse.data.student_stats || {}
    
  } catch (error) {
    console.error('Error loading profile data:', error)
    alert('Erreur lors du chargement du profil: ' + (error.djangoMessage || error.message))
  }
}

onMounted(() => {
  loadProfileData()
})
</script>

<style scoped>
.student-profile {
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

.profile-content {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 30px;
}

.main-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  color: #2c3e50;
  margin: 0;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e9ecef;
}

.academic-details {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f8f9fa;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-item .label {
  color: #7f8c8d;
  font-weight: 500;
}

.detail-item .value {
  color: #2c3e50;
  font-weight: 500;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quick-stats h3,
.account-actions h3 {
  color: #2c3e50;
  margin-bottom: 20px;
}

.stats-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f8f9fa;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-label {
  color: #7f8c8d;
  font-size: 14px;
}

.stat-value {
  color: #2c3e50;
  font-weight: 600;
  font-size: 18px;
}

.actions-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (max-width: 1024px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
  
  .sidebar {
    order: -1;
  }
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .detail-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
}
</style>