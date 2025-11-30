import { ref, computed } from 'vue'
import { useNotifications } from './useNotifications'
import { validateFile, formatFileSize } from '@/utils/helpers/fileValidator'

export function useFileUpload(options = {}) {
  const { showError, showSuccess } = useNotifications()
  
  const {
    allowedTypes = [],
    maxSizeMB = 5,
    multiple = false,
    autoUpload = false
  } = options

  // State
  const files = ref([])
  const uploadedFiles = ref([])
  const isUploading = ref(false)
  const uploadProgress = ref(0)
  const errors = ref([])

  // Computed
  const totalSize = computed(() => {
    return files.value.reduce((total, file) => total + file.size, 0)
  })

  const formattedTotalSize = computed(() => {
    return formatFileSize(totalSize.value)
  })

  const canUpload = computed(() => {
    return files.value.length > 0 && errors.value.length === 0
  })

  const hasFiles = computed(() => files.value.length > 0)

  // Methods
  const selectFiles = (fileList) => {
    errors.value = []
    
    const newFiles = Array.from(fileList)
    
    if (!multiple && newFiles.length > 1) {
      showError('Only one file can be selected')
      return
    }

    newFiles.forEach(file => {
      const validation = validateFile(file, { allowedTypes, maxSizeMB })
      
      if (validation.isValid) {
        if (!multiple) {
          files.value = [file]
        } else {
          files.value.push(file)
        }
      } else {
        errors.value.push(...validation.errors.map(err => `${file.name}: ${err}`))
      }
    })

    if (errors.value.length > 0) {
      showError(errors.value[0])
    }

    if (autoUpload && canUpload.value) {
      upload()
    }
  }

  const removeFile = (index) => {
    files.value.splice(index, 1)
  }

  const clearFiles = () => {
    files.value = []
    errors.value = []
    uploadProgress.value = 0
  }

  const upload = async (uploadUrl, additionalData = {}) => {
    if (!canUpload.value) {
      showError('No valid files to upload')
      return { success: false }
    }

    isUploading.value = true
    uploadProgress.value = 0

    try {
      const formData = new FormData()
      
      // Add files
      files.value.forEach(file => {
        formData.append(multiple ? 'files[]' : 'file', file)
      })

      // Add additional data
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key])
      })

      // Upload with progress tracking
      const response = await http.post(uploadUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            uploadProgress.value = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            )
          }
        }
      })

      uploadedFiles.value = response.data.files || [response.data]
      showSuccess(`File${files.value.length > 1 ? 's' : ''} uploaded successfully`)
      
      clearFiles()
      
      return { success: true, data: response.data }
    } catch (error) {
      showError(error.response?.data?.message || 'Upload failed')
      return { success: false, error }
    } finally {
      isUploading.value = false
      uploadProgress.value = 0
    }
  }

  const download = async (fileUrl, filename = null) => {
    try {
      const response = await http.get(fileUrl, {
        responseType: 'blob'
      })

      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename || 'download'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      return { success: true }
    } catch (error) {
      showError('Download failed')
      return { success: false, error }
    }
  }

  const preview = (file) => {
    if (file.type.startsWith('image/')) {
      return URL.createObjectURL(file)
    }
    return null
  }

  return {
    // State
    files,
    uploadedFiles,
    isUploading,
    uploadProgress,
    errors,

    // Computed
    totalSize,
    formattedTotalSize,
    canUpload,
    hasFiles,

    // Methods
    selectFiles,
    removeFile,
    clearFiles,
    upload,
    download,
    preview
  }
}