 
<template>
  <BaseCard class="search-filters" :padding="'medium'">
    <form @submit.prevent="handleSubmit">
      <div class="filters-row">
        <BaseInput
          v-model="filters.search"
          label="Recherche"
          placeholder="Rechercher..."
          icon="fa-solid fa-search"
          clearable
        />
        
        <BaseInput
          v-if="showStatusFilter"
          v-model="filters.status"
          label="Statut"
          type="select"
        >
          <option value="">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="approved">Approuvé</option>
          <option value="rejected">Rejeté</option>
        </BaseInput>
        
        <BaseInput
          v-if="showDateFilter"
          v-model="filters.startDate"
          label="Date de début"
          type="date"
        />
        
        <BaseInput
          v-if="showDateFilter"
          v-model="filters.endDate"
          label="Date de fin"
          type="date"
        />
      </div>
      
      <div class="filters-actions">
        <BaseButton type="submit" variant="medical">
          <FontAwesomeIcon icon="fa-solid fa-filter" />
          Appliquer les filtres
        </BaseButton>
        
        <BaseButton type="button" variant="outline" @click="handleReset">
          <FontAwesomeIcon icon="fa-solid fa-undo" />
          Réinitialiser
        </BaseButton>
      </div>
    </form>
  </BaseCard>
</template>

<script setup>
import { reactive, watch } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const props = defineProps({
  showStatusFilter: {
    type: Boolean,
    default: true
  },
  showDateFilter: {
    type: Boolean,
    default: true
  },
  initialFilters: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['filters-change', 'filters-reset'])

const filters = reactive({
  search: '',
  status: '',
  startDate: '',
  endDate: '',
  ...props.initialFilters
})

const handleSubmit = () => {
  emit('filters-change', { ...filters })
}

const handleReset = () => {
  Object.keys(filters).forEach(key => {
    filters[key] = ''
  })
  emit('filters-reset')
  emit('filters-change', { ...filters })
}

// Emit changes when filters are modified
watch(
  () => ({ ...filters }),
  (newFilters) => {
    emit('filters-change', newFilters)
  },
  { deep: true }
)
</script>

<style lang="scss" scoped>
.search-filters {
  margin-bottom: var(--spacing-lg);
}

.filters-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.filters-actions {
  display: flex;
  gap: var(--spacing-md);
  justify-content: flex-end;
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
}
</style>