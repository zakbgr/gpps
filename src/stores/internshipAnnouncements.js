import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { http } from '@/utils/api/http'
import { INTERNSHIP_ANNOUNCEMENT_ENDPOINTS } from '@/utils/api/endpoints'

export const useInternshipAnnouncementsStore = defineStore('internshipAnnouncements', () => {
  const announcements = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Computed properties
  const announcementsCount = computed(() => announcements.value.length)
  
  const activeOffersCount = computed(() => 
    announcements.value.filter(offer => {
      if (!offer.start_date || !offer.end_date) return false
      const today = new Date()
      const startDate = new Date(offer.start_date)
      const endDate = new Date(offer.end_date)
      return today >= startDate && today <= endDate && offer.status === 'active'
    }).length
  )
  
  const upcomingOffersCount = computed(() => 
    announcements.value.filter(offer => {
      if (!offer.start_date) return false
      const today = new Date()
      const startDate = new Date(offer.start_date)
      return today < startDate && offer.status === 'active'
    }).length
  )

  // Methods
  const fetchAnnouncements = async (filters = {}) => {
    loading.value = true
    error.value = null
    try {
      const response = await http.get(INTERNSHIP_ANNOUNCEMENT_ENDPOINTS.ACTIVE, { params: filters })
      announcements.value = response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des offres'
      console.error('Error fetching announcements:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchAnnouncementById = async (announcementId) => {
    loading.value = true
    error.value = null
    try {
      const response = await http.get(`${INTERNSHIP_ANNOUNCEMENT_ENDPOINTS.BASE}${announcementId}/`)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des détails de l\'offre'
      throw err
    } finally {
      loading.value = false
    }
  }

  const searchAnnouncements = async (searchParams) => {
    loading.value = true
    error.value = null
    try {
      const response = await http.get(INTERNSHIP_ANNOUNCEMENT_ENDPOINTS.SEARCH, { params: searchParams })
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la recherche'
      throw err
    } finally {
      loading.value = false
    }
  }

  const getAnnouncementById = (announcementId) => {
    return announcements.value.find(announcement => announcement.id === announcementId)
  }

  const getAnnouncementsByEstablishment = (establishmentId) => {
    return announcements.value.filter(announcement => announcement.establishment === establishmentId)
  }

  const getAnnouncementsByService = (serviceId) => {
    return announcements.value.filter(announcement => announcement.service === serviceId)
  }

  return {
    // State
    announcements,
    loading,
    error,
    
    // Computed
    announcementsCount,
    activeOffersCount,
    upcomingOffersCount,
    
    // Methods
    fetchAnnouncements,
    fetchAnnouncementById,
    searchAnnouncements,
    getAnnouncementById,
    getAnnouncementsByEstablishment,
    getAnnouncementsByService
  }
})