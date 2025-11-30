 
<template>
  <div :class="spinnerClasses" :style="spinnerStyle">
    <div class="loading-spinner__circle"></div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  size: {
    type: String,
    default: 'medium',
    validator: (value) => ['small', 'medium', 'large'].includes(value)
  },
  color: {
    type: String,
    default: 'currentColor'
  }
})

const spinnerClasses = computed(() => [
  'loading-spinner',
  `loading-spinner--${props.size}`
])

const spinnerStyle = computed(() => ({
  color: props.color
}))
</script>

<style lang="scss" scoped>
.loading-spinner {
  display: inline-block;
  
  &__circle {
    border: 2px solid transparent;
    border-top: 2px solid currentColor;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  // Sizes
  &--small &__circle {
    width: 16px;
    height: 16px;
  }
  
  &--medium &__circle {
    width: 24px;
    height: 24px;
  }
  
  &--large &__circle {
    width: 32px;
    height: 32px;
  }
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>