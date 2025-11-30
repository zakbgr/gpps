 
<template>
  <div class="file-uploader">
    <input
      ref="fileInput"
      type="file"
      :multiple="multiple"
      :accept="accept"
      class="file-uploader__input"
      @change="handleFileSelect"
    >
    
    <div
      :class="dropzoneClasses"
      @click="triggerFileInput"
      @drop="handleDrop"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
    >
      <FontAwesomeIcon :icon="uploadIcon" class="file-uploader__icon" />
      
      <div class="file-uploader__content">
        <h4 v-if="!hasFiles">{{ title }}</h4>
        <p v-if="!hasFiles">{{ subtitle }}</p>
        
        <div v-if="hasFiles" class="file-uploader__files">
          <div v-for="(file, index) in files" :key="index" class="file-item">
            <div class="file-info">
              <FontAwesomeIcon icon="fa-solid fa-file" class="file-icon" />
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">({{ formatFileSize(file.size) }})</span>
            </div>
            <button class="file-remove" @click.stop="removeFile(index)">
              <FontAwesomeIcon icon="fa-solid fa-times" />
            </button>
          </div>
        </div>
        
        <BaseButton v-if="!hasFiles" variant="outline-medical" size="small">
          <FontAwesomeIcon icon="fa-solid fa-upload" />
          Parcourir les fichiers
        </BaseButton>
      </div>
    </div>
    
    <div v-if="error" class="file-uploader__error">
      {{ error }}
    </div>
    
    <div v-if="files.length > 0" class="file-uploader__actions">
      <BaseButton size="small" variant="outline" @click="clearFiles">
        Effacer tout
      </BaseButton>
      <BaseButton 
        size="small" 
        variant="medical" 
        :loading="uploading"
        @click="handleUpload"
      >
        <FontAwesomeIcon icon="fa-solid fa-cloud-upload-alt" />
        Téléverser
      </BaseButton>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import BaseButton from '@/components/ui/BaseButton.vue'
import { validateFile, formatFileSize } from '@/utils/helpers/fileValidator'

const props = defineProps({
  multiple: {
    type: Boolean,
    default: false
  },
  accept: {
    type: String,
    default: '*/*'
  },
  maxSize: {
    type: Number,
    default: 5 // MB
  },
  title: {
    type: String,
    default: 'Déposer les fichiers ici'
  },
  subtitle: {
    type: String,
    default: 'ou cliquez pour parcourir'
  },
  allowedTypes: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['files-selected', 'upload', 'error'])

const fileInput = ref(null)
const files = ref([])
const error = ref('')
const uploading = ref(false)
const isDragging = ref(false)

const hasFiles = computed(() => files.value.length > 0)
const uploadIcon = computed(() => 
  hasFiles.value ? 'fa-solid fa-file-check' : 'fa-solid fa-cloud-upload-alt'
)

const dropzoneClasses = computed(() => [
  'file-uploader__dropzone',
  {
    'file-uploader__dropzone--dragging': isDragging.value,
    'file-uploader__dropzone--has-files': hasFiles.value
  }
])

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event) => {
  const selectedFiles = Array.from(event.target.files)
  processFiles(selectedFiles)
  event.target.value = '' // Reset input
}

const handleDrop = (event) => {
  event.preventDefault()
  isDragging.value = false
  
  const droppedFiles = Array.from(event.dataTransfer.files)
  processFiles(droppedFiles)
}

const handleDragOver = (event) => {
  event.preventDefault()
  isDragging.value = true
}

const handleDragLeave = (event) => {
  event.preventDefault()
  isDragging.value = false
}

const processFiles = (fileList) => {
  error.value = ''
  
  if (!props.multiple && fileList.length > 1) {
    error.value = 'Un seul fichier peut être sélectionné'
    emit('error', error.value)
    return
  }
  
  const validFiles = []
  
  fileList.forEach(file => {
    const validation = validateFile(file, {
      allowedTypes: props.allowedTypes,
      maxSizeMB: props.maxSize
    })
    
    if (validation.isValid) {
      validFiles.push(file)
    } else {
      error.value = validation.errors[0]
      emit('error', validation.errors[0])
    }
  })
  
  if (validFiles.length > 0) {
    if (props.multiple) {
      files.value.push(...validFiles)
    } else {
      files.value = [validFiles[0]]
    }
    emit('files-selected', props.multiple ? files.value : files.value[0])
  }
}

const removeFile = (index) => {
  files.value.splice(index, 1)
  emit('files-selected', props.multiple ? files.value : files.value[0] || null)
}

const clearFiles = () => {
  files.value = []
  emit('files-selected', props.multiple ? [] : null)
}

const handleUpload = async () => {
  if (files.value.length === 0) return
  
  uploading.value = true
  try {
    await emit('upload', props.multiple ? files.value : files.value[0])
  } catch (err) {
    error.value = 'Erreur lors du téléversement'
    emit('error', err)
  } finally {
    uploading.value = false
  }
}
</script>

<style lang="scss" scoped>
.file-uploader {
  &__input {
    display: none;
  }
  
  &__dropzone {
    border: 2px dashed var(--border);
    border-radius: var(--border-radius-md);
    padding: var(--spacing-xl);
    text-align: center;
    cursor: pointer;
    transition: all var(--transition-base);
    background: var(--white);
    
    &:hover {
      border-color: var(--medical);
    }
    
    &--dragging {
      border-color: var(--medical);
      background: rgba(var(--medical), 0.05);
    }
    
    &--has-files {
      text-align: left;
      padding: var(--spacing-lg);
    }
  }
  
  &__icon {
    font-size: 3rem;
    color: var(--medical);
    margin-bottom: var(--spacing-md);
    
    .file-uploader__dropzone--has-files & {
      display: none;
    }
  }
  
  &__content {
    h4 {
      margin: 0 0 var(--spacing-xs);
      color: var(--medical);
    }
    
    p {
      margin: 0 0 var(--spacing-md);
      color: var(--text-light);
    }
  }
  
  &__files {
    .file-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-sm) 0;
      border-bottom: 1px solid var(--border);
      
      &:last-child {
        border-bottom: none;
      }
    }
    
    .file-info {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
    }
    
    .file-icon {
      color: var(--medical);
    }
    
    .file-name {
      font-weight: var(--font-weight-medium);
    }
    
    .file-size {
      color: var(--text-light);
      font-size: var(--font-size-sm);
    }
    
    .file-remove {
      background: none;
      border: none;
      color: var(--danger);
      cursor: pointer;
      padding: var(--spacing-xs);
      border-radius: var(--border-radius);
      
      &:hover {
        background: var(--gray-100);
      }
    }
  }
  
  &__error {
    color: var(--danger);
    font-size: var(--font-size-sm);
    margin-top: var(--spacing-sm);
  }
  
  &__actions {
    display: flex;
    gap: var(--spacing-md);
    justify-content: flex-end;
    margin-top: var(--spacing-lg);
  }
}
</style>