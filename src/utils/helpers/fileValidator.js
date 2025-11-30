 
// File validation utilities
export const FILE_TYPES = {
  PDF: 'application/pdf',
  DOC: 'application/msword',
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  IMAGE: 'image/*',
  JPEG: 'image/jpeg',
  PNG: 'image/png'
}

export const FILE_EXTENSIONS = {
  [FILE_TYPES.PDF]: '.pdf',
  [FILE_TYPES.DOC]: '.doc',
  [FILE_TYPES.DOCX]: '.docx',
  [FILE_TYPES.JPEG]: ['.jpg', '.jpeg'],
  [FILE_TYPES.PNG]: '.png'
}

// Maximum file sizes in MB
export const MAX_FILE_SIZES = {
  CV: 5, // 5MB for CV
  COVER_LETTER: 2, // 2MB for cover letter
  AVATAR: 1, // 1MB for profile pictures
  EVALUATION: 10, // 10MB for evaluation documents
  GENERAL: 5 // 5MB for general uploads
}

/**
 * Validate file type
 */
export const validateFileType = (file, allowedTypes) => {
  if (!file || !allowedTypes) return true
  
  if (Array.isArray(allowedTypes)) {
    return allowedTypes.some(type => {
      if (type.endsWith('/*')) {
        const category = type.split('/')[0]
        return file.type.startsWith(`${category}/`)
      }
      return file.type === type
    })
  }
  
  return file.type === allowedTypes
}

/**
 * Validate file size
 */
export const validateFileSize = (file, maxSizeMB) => {
  if (!file || !maxSizeMB) return true
  const maxSizeBytes = maxSizeMB * 1024 * 1024
  return file.size <= maxSizeBytes
}

/**
 * Get file size in human readable format
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Validate file for upload
 */
export const validateFile = (file, options = {}) => {
  const {
    allowedTypes = [],
    maxSizeMB = MAX_FILE_SIZES.GENERAL,
    required = false
  } = options

  const errors = []

  if (required && !file) {
    errors.push('File is required')
    return { isValid: false, errors }
  }

  if (!file) {
    return { isValid: true, errors: [] }
  }

  // Check file type
  if (allowedTypes.length > 0 && !validateFileType(file, allowedTypes)) {
    const allowedExtensions = allowedTypes
      .map(type => FILE_EXTENSIONS[type] || type)
      .flat()
      .join(', ')
    errors.push(`File type not allowed. Allowed types: ${allowedExtensions}`)
  }

  // Check file size
  if (!validateFileSize(file, maxSizeMB)) {
    errors.push(`File too large. Maximum size: ${maxSizeMB}MB`)
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Create file object from base64
 */
export const base64ToFile = (base64, filename, mimeType) => {
  const byteCharacters = atob(base64.split(',')[1])
  const byteArrays = []
  
  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512)
    const byteNumbers = new Array(slice.length)
    
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i)
    }
    
    const byteArray = new Uint8Array(byteNumbers)
    byteArrays.push(byteArray)
  }
  
  const blob = new Blob(byteArrays, { type: mimeType })
  return new File([blob], filename, { type: mimeType })
}

/**
 * Read file as base64
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = error => reject(error)
  })
}

/**
 * Download file from blob
 */
export const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}