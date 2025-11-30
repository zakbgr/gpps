 
import { ref, reactive, computed } from 'vue'
import { useNotifications } from './useNotifications'

export function useForm(initialData = {}, options = {}) {
  const { showError, showSuccess } = useNotifications()
  
  const {
    validationSchema = null,
    submitFn = null,
    successMessage = null,
    resetOnSubmit = false
  } = options

  // Form state
  const form = reactive({ ...initialData })
  const errors = ref({})
  const isSubmitting = ref(false)
  const isDirty = ref(false)
  const touched = ref({})

  // Computed
  const isValid = computed(() => {
    if (validationSchema) {
      try {
        validationSchema.parse(form)
        return Object.keys(errors.value).length === 0
      } catch {
        return false
      }
    }
    return true
  })

  const hasErrors = computed(() => Object.keys(errors.value).length > 0)

  // Methods
  const setField = (field, value) => {
    form[field] = value
    isDirty.value = true
    validateField(field)
  }

  const setFields = (fields) => {
    Object.keys(fields).forEach(key => {
      form[key] = fields[key]
    })
    isDirty.value = true
    validateForm()
  }

  const reset = (newData = null) => {
    Object.keys(form).forEach(key => {
      delete form[key]
    })
    
    if (newData) {
      Object.assign(form, newData)
    } else {
      Object.assign(form, initialData)
    }
    
    errors.value = {}
    isSubmitting.value = false
    isDirty.value = false
    touched.value = {}
  }

  const validateField = async (field) => {
    if (!validationSchema) return true

    try {
      // Validate just this field
      const fieldSchema = validationSchema.pick({ [field]: true })
      await fieldSchema.parseAsync({ [field]: form[field] })
      
      if (errors.value[field]) {
        delete errors.value[field]
      }
      
      return true
    } catch (error) {
      if (error.errors && error.errors[0]) {
        errors.value[field] = error.errors[0].message
      }
      return false
    }
  }

  const validateForm = async () => {
    if (!validationSchema) return true

    try {
      await validationSchema.parseAsync(form)
      errors.value = {}
      return true
    } catch (error) {
      const newErrors = {}
      error.errors.forEach(err => {
        const path = err.path[0]
        newErrors[path] = err.message
      })
      errors.value = newErrors
      return false
    }
  }

  const handleBlur = (field) => {
    touched.value[field] = true
    validateField(field)
  }

  const submit = async (additionalData = {}) => {
    isSubmitting.value = true

    try {
      // Validate form
      const isValid = await validateForm()
      if (!isValid) {
        showError('Please fix the errors in the form')
        return { success: false, errors: errors.value }
      }

      // Merge additional data
      const submitData = { ...form, ...additionalData }

      // Call submit function if provided
      let result
      if (submitFn) {
        result = await submitFn(submitData)
      }

      // Show success message
      if (successMessage) {
        showSuccess(successMessage)
      }

      // Reset form if needed
      if (resetOnSubmit) {
        reset()
      } else {
        isDirty.value = false
      }

      return { success: true, data: result }
    } catch (error) {
      // Handle API validation errors
      if (error.response?.status === 422) {
        errors.value = error.response.data.errors || {}
        showError('Please fix the errors in the form')
      } else {
        showError(error.response?.data?.message || 'An error occurred while submitting the form')
      }
      
      return { success: false, error }
    } finally {
      isSubmitting.value = false
    }
  }

  const getFieldError = (field) => {
    return errors.value[field]
  }

  const hasFieldError = (field) => {
    return !!errors.value[field] && touched.value[field]
  }

  const clearErrors = () => {
    errors.value = {}
  }

  const clearFieldError = (field) => {
    if (errors.value[field]) {
      delete errors.value[field]
    }
  }

  return {
    // State
    form,
    errors,
    isSubmitting,
    isDirty,
    touched,

    // Computed
    isValid,
    hasErrors,

    // Methods
    setField,
    setFields,
    reset,
    validateField,
    validateForm,
    handleBlur,
    submit,
    getFieldError,
    hasFieldError,
    clearErrors,
    clearFieldError
  }
}