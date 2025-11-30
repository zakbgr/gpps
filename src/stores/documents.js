import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { http } from '@/utils/api/http'
import { DOCUMENT_ENDPOINTS, STUDENT_ENDPOINTS } from '@/utils/api/endpoints'

export const useDocumentsStore = defineStore('documents', () => {
  const documents = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Computed properties
  const documentsCount = computed(() => documents.value.length)
  
  const pendingDocumentsCount = computed(() => 
    documents.value.filter(doc => doc.status === 'pending' || doc.status === 'under_review').length
  )
  
  const approvedDocumentsCount = computed(() => 
    documents.value.filter(doc => doc.status === 'approved').length
  )
  
  const rejectedDocumentsCount = computed(() => 
    documents.value.filter(doc => doc.status === 'rejected').length
  )

  // Methods
  const fetchDocuments = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await http.get(STUDENT_ENDPOINTS.DOCUMENTS)
      documents.value = response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des documents'
      console.error('Error fetching documents:', err)
    } finally {
      loading.value = false
    }
  }

  const uploadDocument = async (documentData) => {
    loading.value = true
    error.value = null
    try {
      const formData = new FormData()
      Object.keys(documentData).forEach(key => {
        formData.append(key, documentData[key])
      })
      
      const response = await http.post(DOCUMENT_ENDPOINTS.UPLOAD, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      documents.value.push(response.data)
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors du téléchargement du document'
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteDocument = async (documentId) => {
    loading.value = true
    error.value = null
    try {
      await http.delete(`${DOCUMENT_ENDPOINTS.BASE}${documentId}/`)
      documents.value = documents.value.filter(doc => doc.id !== documentId)
    } catch (err) {
      error.value = err.message || 'Erreur lors de la suppression du document'
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateDocument = async (documentId, updateData) => {
    loading.value = true
    error.value = null
    try {
      const response = await http.patch(`${DOCUMENT_ENDPOINTS.BASE}${documentId}/`, updateData)
      const index = documents.value.findIndex(doc => doc.id === documentId)
      if (index !== -1) {
        documents.value[index] = response.data
      }
      return response.data
    } catch (err) {
      error.value = err.message || 'Erreur lors de la mise à jour du document'
      throw err
    } finally {
      loading.value = false
    }
  }

  const getDocumentById = (documentId) => {
    return documents.value.find(doc => doc.id === documentId)
  }

  return {
    // State
    documents,
    loading,
    error,
    
    // Computed
    documentsCount,
    pendingDocumentsCount,
    approvedDocumentsCount,
    rejectedDocumentsCount,
    
    // Methods
    fetchDocuments,
    uploadDocument,
    deleteDocument,
    updateDocument,
    getDocumentById
  }
})