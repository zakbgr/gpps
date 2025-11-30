import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { http } from '@/utils/api/http'
import { CANDIDACY_ENDPOINTS } from '@/utils/api/endpoints'

export const useApplicationsStore = defineStore('applications', () => {
  const applications = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Computed properties
  const applicationsCount = computed(() => applications.value.length)
  
  const pendingApplicationsCount = computed(() => 
    applications.value.filter(app => app.status === 'pending' || app.status === 'submitted').length
  )
  
  const acceptedApplicationsCount = computed(() => 
    applications.value.filter(app => app.status === 'accepted').length
  )
  
  const rejectedApplicationsCount = computed(() => 
    applications.value.filter(app => app.status === 'rejected').length
  )

  // Methods
  const fetchApplications = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await http.get(CANDIDACY_ENDPOINTS.MY_CANDIDACIES)
      applications.value = response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des candidatures'
      console.error('Error fetching applications:', err)
    } finally {
      loading.value = false
    }
  }

  const createApplication = async (applicationData) => {
    loading.value = true
    error.value = null
    try {
      const response = await http.post(CANDIDACY_ENDPOINTS.BASE, applicationData)
      applications.value.push(response.data)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la création de la candidature'
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateApplication = async (applicationId, updateData) => {
    loading.value = true
    error.value = null
    try {
      const response = await http.patch(`${CANDIDACY_ENDPOINTS.BASE}${applicationId}/`, updateData)
      const index = applications.value.findIndex(app => app.id === applicationId)
      if (index !== -1) {
        applications.value[index] = response.data
      }
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la mise à jour de la candidature'
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteApplication = async (applicationId) => {
    loading.value = true
    error.value = null
    try {
      await http.delete(`${CANDIDACY_ENDPOINTS.BASE}${applicationId}/`)
      applications.value = applications.value.filter(app => app.id !== applicationId)
    } catch (err) {
      error.value = err.message || 'Erreur lors de la suppression de la candidature'
      throw err
    } finally {
      loading.value = false
    }
  }

  const getApplicationById = (applicationId) => {
    return applications.value.find(app => app.id === applicationId)
  }

  const getApplicationsByAnnouncement = (announcementId) => {
    return applications.value.filter(app => app.internship_announcement === announcementId)
  }

  return {
    // State
    applications,
    loading,
    error,
    
    // Computed
    applicationsCount,
    pendingApplicationsCount,
    acceptedApplicationsCount,
    rejectedApplicationsCount,
    
    // Methods
    fetchApplications,
    createApplication,
    updateApplication,
    deleteApplication,
    getApplicationById,
    getApplicationsByAnnouncement
  }
})