 
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ENDPOINTS, buildUrl } from '@/utils/api/endpoints'
import http from '@/utils/api/http'
import { useAuthStore } from './auth'

export const useOffersStore = defineStore('offers', () => {
  // State
  const offers = ref([])
  const currentOffer = ref(null)
  const isLoading = ref(false)
  const pagination = ref({
    page: 1,
    page_size: 12,
    total: 0,
    total_pages: 0
  })
  const filters = ref({
    search: '',
    hospital: '',
    service: '',
    status: 'active',
    start_date: '',
    end_date: ''
  })

  // Getters
  const activeOffers = computed(() => 
    offers.value.filter(offer => offer.status === 'active' && new Date(offer.application_deadline) > new Date())
  )
  const expiredOffers = computed(() => 
    offers.value.filter(offer => new Date(offer.application_deadline) <= new Date())
  )
  const pendingOffers = computed(() => 
    offers.value.filter(offer => offer.status === 'pending')
  )
  const myOffers = computed(() => {
    const authStore = useAuthStore()
    return offers.value.filter(offer => offer.hospital_admin === authStore.user?.id)
  })

  // Actions
  const fetchOffers = async (params = {}) => {
    isLoading.value = true
    try {
      const response = await http.get(ENDPOINTS.OFFERS.BASE, {
        params: { ...pagination.value, ...filters.value, ...params }
      })
      
      offers.value = response.data.results
      pagination.value = {
        page: response.data.current_page,
        page_size: response.data.page_size,
        total: response.data.total_count,
        total_pages: response.data.total_pages
      }
      
      return offers.value
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const fetchOfferById = async (offerId) => {
    try {
      const response = await http.get(buildUrl(ENDPOINTS.OFFERS.BASE + '{id}/', { id: offerId }))
      currentOffer.value = response.data
      return currentOffer.value
    } catch (error) {
      throw error
    }
  }

  const createOffer = async (offerData) => {
    try {
      const response = await http.post(ENDPOINTS.OFFERS.BASE, offerData)
      offers.value.unshift(response.data)
      return response.data
    } catch (error) {
      throw error
    }
  }

  const updateOffer = async (offerId, offerData) => {
    try {
      const response = await http.put(
        buildUrl(ENDPOINTS.OFFERS.BASE + '{id}/', { id: offerId }),
        offerData
      )
      
      const index = offers.value.findIndex(offer => offer.id === offerId)
      if (index !== -1) {
        offers.value[index] = response.data
      }
      
      if (currentOffer.value?.id === offerId) {
        currentOffer.value = response.data
      }
      
      return response.data
    } catch (error) {
      throw error
    }
  }

  const deleteOffer = async (offerId) => {
    try {
      await http.delete(buildUrl(ENDPOINTS.OFFERS.BASE + '{id}/', { id: offerId }))
      offers.value = offers.value.filter(offer => offer.id !== offerId)
      return { success: true }
    } catch (error) {
      throw error
    }
  }

  const publishOffer = async (offerId) => {
    return await updateOffer(offerId, { status: 'active' })
  }

  const unpublishOffer = async (offerId) => {
    return await updateOffer(offerId, { status: 'draft' })
  }

  const validateOffer = async (offerId, validationData) => {
    try {
      const response = await http.post(
        buildUrl(ENDPOINTS.OFFERS.VALIDATION + '{id}/', { id: offerId }),
        validationData
      )
      
      const index = offers.value.findIndex(offer => offer.id === offerId)
      if (index !== -1) {
        offers.value[index] = response.data
      }
      
      return response.data
    } catch (error) {
      throw error
    }
  }

  const fetchHospitalOffers = async (hospitalId) => {
    try {
      const response = await http.get(ENDPOINTS.OFFERS.HOSPITAL_OFFERS, {
        params: { hospital_id: hospitalId }
      })
      return response.data
    } catch (error) {
      throw error
    }
  }

  const searchOffers = async (searchParams) => {
    try {
      const response = await http.get(ENDPOINTS.OFFERS.SEARCH, {
        params: searchParams
      })
      return response.data
    } catch (error) {
      throw error
    }
  }

  const getOfferStats = async () => {
    try {
      const response = await http.get(ENDPOINTS.OFFERS.STATS)
      return response.data
    } catch (error) {
      throw error
    }
  }

  const updateFilters = (newFilters) => {
    filters.value = { ...filters.value, ...newFilters }
  }

  const resetFilters = () => {
    filters.value = {
      search: '',
      hospital: '',
      service: '',
      status: 'active',
      start_date: '',
      end_date: ''
    }
  }

  return {
    // State
    offers,
    currentOffer,
    isLoading,
    pagination,
    filters,

    // Getters
    activeOffers,
    expiredOffers,
    pendingOffers,
    myOffers,

    // Actions
    fetchOffers,
    fetchOfferById,
    createOffer,
    updateOffer,
    deleteOffer,
    publishOffer,
    unpublishOffer,
    validateOffer,
    fetchHospitalOffers,
    searchOffers,
    getOfferStats,
    updateFilters,
    resetFilters
  }
})