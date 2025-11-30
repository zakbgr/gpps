 
import { ref } from 'vue'
import { useNotifications } from './useNotifications'

export function useApi() {
  const { showError, showSuccess, showWarning } = useNotifications()
  
  const loading = ref(false)
  const error = ref(null)
  const data = ref(null)

  const execute = async (apiCall, options = {}) => {
    const {
      successMessage = null,
      errorMessage = null,
      showLoading = true,
      rethrowError = false
    } = options

    loading.value = showLoading
    error.value = null
    data.value = null

    try {
      const response = await apiCall()
      data.value = response.data

      if (successMessage) {
        showSuccess(successMessage)
      }

      return response.data
    } catch (err) {
      error.value = err.response?.data || { 
        message: errorMessage || 'An unexpected error occurred' 
      }

      // Only show error if not handled by interceptor
      if (!err.response || err.response.status >= 500) {
        showError(error.value.message)
      }

      if (rethrowError) {
        throw err
      }

      return null
    } finally {
      loading.value = false
    }
  }

  const get = async (url, options = {}) => {
    return execute(() => http.get(url), options)
  }

  const post = async (url, payload, options = {}) => {
    return execute(() => http.post(url, payload), options)
  }

  const put = async (url, payload, options = {}) => {
    return execute(() => http.put(url, payload), options)
  }

  const patch = async (url, payload, options = {}) => {
    return execute(() => http.patch(url, payload), options)
  }

  const deleteResource = async (url, options = {}) => {
    return execute(() => http.delete(url), options)
  }

  const reset = () => {
    loading.value = false
    error.value = null
    data.value = null
  }

  return {
    // State
    loading,
    error,
    data,

    // Methods
    execute,
    get,
    post,
    put,
    patch,
    delete: deleteResource,
    reset
  }
}