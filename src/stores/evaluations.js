
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { http } from '@/utils/api/http'
import { EVALUATION_ENDPOINTS } from '@/utils/api/endpoints'

export const useEvaluationsStore = defineStore('evaluations', () => {
  const evaluations = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Computed properties
  const evaluationsCount = computed(() => evaluations.value.length)
  
  const pendingEvaluationsCount = computed(() => 
    evaluations.value.filter(evaluation => evaluation.status === 'pending').length
  )
  
  const completedEvaluationsCount = computed(() => 
    evaluations.value.filter(evaluation => evaluation.status === 'completed').length
  )
  
  const averageScore = computed(() => {
    if (evaluations.value.length === 0) return 0
    const completed = evaluations.value.filter(e => e.status === 'completed' && e.score)
    if (completed.length === 0) return 0
    const total = completed.reduce((sum, evaluation) => sum + evaluation.score, 0)
    return (total / completed.length).toFixed(1)
  })

  // Methods
  const fetchEvaluations = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await http.get(EVALUATION_ENDPOINTS.BY_STUDENT)
      evaluations.value = response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des évaluations'
      console.error('Error fetching evaluations:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchEvaluationById = async (evaluationId) => {
    loading.value = true
    error.value = null
    try {
      const response = await http.get(`${EVALUATION_ENDPOINTS.BASE}${evaluationId}/`)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement de l\'évaluation'
      throw err
    } finally {
      loading.value = false
    }
  }

  const submitEvaluation = async (evaluationData) => {
    loading.value = true
    error.value = null
    try {
      const response = await http.post(EVALUATION_ENDPOINTS.BASE, evaluationData)
      evaluations.value.push(response.data)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la soumission de l\'évaluation'
      throw err
    } finally {
      loading.value = false
    }
  }

  const getEvaluationById = (evaluationId) => {
    return evaluations.value.find(evaluation => evaluation.id === evaluationId)
  }

  const getEvaluationsByInternship = (internshipId) => {
    return evaluations.value.filter(evaluation => evaluation.internship === internshipId)
  }

  return {
    // State
    evaluations,
    loading,
    error,
    
    // Computed
    evaluationsCount,
    pendingEvaluationsCount,
    completedEvaluationsCount,
    averageScore,
    
    // Methods
    fetchEvaluations,
    fetchEvaluationById,
    submitEvaluation,
    getEvaluationById,
    getEvaluationsByInternship
  }
})