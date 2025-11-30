<template>
  <div :class="['base-card', { 'base-card--hover': hover }]">
    <div v-if="$slots.header" class="base-card__header">
      <slot name="header" />
    </div>
    <div class="base-card__content">
      <slot />
    </div>
    <div v-if="$slots.footer" class="base-card__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  hover: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.base-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.base-card--hover:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  transition: box-shadow 0.2s ease;
}

.base-card__header {
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.base-card__content {
  padding: 20px;
}

.base-card__footer {
  padding: 20px;
  border-top: 1px solid #eee;
  background: #f8f9fa;
}
</style>
