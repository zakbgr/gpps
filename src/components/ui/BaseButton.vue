<template>
  <button
    :class="buttonClasses"
    :type="type"
    :disabled="loading || disabled"
    @click="handleClick"
  >
    <LoadingSpinner v-if="loading" class="button-spinner" />
    <span class="button-content">
      <slot />
    </span>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import LoadingSpinner from './LoadingSpinner.vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'medical',
    validator: (value) => [
      'medical', 'primary', 'success', 'danger', 'warning', 'info', 'outline', 'outline-medical'
    ].includes(value)
  },
  size: {
    type: String,
    default: 'medium',
    validator: (value) => ['small', 'medium', 'large'].includes(value)
  },
  loading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  block: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    default: 'button'
  }
})

const emit = defineEmits(['click'])

const buttonClasses = computed(() => [
  'base-button',
  `base-button--${props.variant}`,
  `base-button--${props.size}`,
  {
    'base-button--block': props.block,
    'base-button--loading': props.loading,
    'base-button--disabled': props.disabled
  }
])

const handleClick = (event) => {
  if (!props.loading && !props.disabled) {
    emit('click', event)
  }
}
</script>

<style lang="scss" scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  font-size: 14px;
  text-decoration: none;
  white-space: nowrap;
  font-family: inherit;
  line-height: 1;
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  // Variants
  &--medical {
    background: #3498db;
    color: #ffffff;
    
    &:hover:not(:disabled) {
      background: #2980b9;
    }
  }
  
  &--primary {
    background: #007bff;
    color: #ffffff;
    
    &:hover:not(:disabled) {
      background: #0056b3;
    }
  }
  
  &--success {
    background: #28a745;
    color: #ffffff;
    
    &:hover:not(:disabled) {
      background: #1e7e34;
    }
  }
  
  &--danger {
    background: #dc3545;
    color: #ffffff;
    
    &:hover:not(:disabled) {
      background: #bd2130;
    }
  }
  
  &--warning {
    background: #ffc107;
    color: #212529;
    
    &:hover:not(:disabled) {
      background: #e0a800;
    }
  }
  
  &--info {
    background: #17a2b8;
    color: #ffffff;
    
    &:hover:not(:disabled) {
      background: #138496;
    }
  }
  
  &--outline {
    background: transparent;
    border: 1px solid #007bff;
    color: #007bff;
    
    &:hover:not(:disabled) {
      background: #007bff;
      color: #ffffff;
    }
  }
  
  &--outline-medical {
    background: transparent;
    border: 1px solid #3498db;
    color: #3498db;
    
    &:hover:not(:disabled) {
      background: #3498db;
      color: #ffffff;
    }
  }

  // Sizes
  &--small {
    padding: 8px 15px;
    font-size: 12px;
  }
  
  &--large {
    padding: 15px 25px;
    font-size: 16px;
  }

  // States
  &--block {
    width: 100%;
  }
  
  &--loading {
    position: relative;
    color: transparent;
    
    .button-content {
      opacity: 0;
    }
  }
}

.button-spinner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.button-content {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>