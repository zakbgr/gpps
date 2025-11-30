 
<template>
  <div class="base-table">
    <div v-if="loading" class="table-loading">
      <LoadingSpinner />
      <span>Chargement...</span>
    </div>
    
    <div v-else-if="!data || data.length === 0" class="table-empty">
      <FontAwesomeIcon icon="fa-solid fa-inbox" class="empty-icon" />
      <p>Aucune donnée disponible</p>
      <BaseButton v-if="emptyAction" :icon="emptyAction.icon" @click="emptyAction.handler">
        {{ emptyAction.label }}
      </BaseButton>
    </div>
    
    <div v-else class="table-container">
      <table :class="tableClasses">
        <thead>
          <tr>
            <th 
              v-for="column in columns" 
              :key="column.key"
              :class="{
                'sortable': column.sortable,
                'sorted': sortBy === column.key
              }"
              @click="column.sortable && handleSort(column.key)"
            >
              <div class="th-content">
                {{ column.label }}
                <FontAwesomeIcon 
                  v-if="sortBy === column.key" 
                  :icon="sortOrder === 'asc' ? 'fa-solid fa-arrow-up' : 'fa-solid fa-arrow-down'" 
                  class="sort-icon" 
                />
              </div>
            </th>
            <th v-if="$slots.actions" class="actions-header">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in paginatedData" :key="item.id || index">
            <td v-for="column in columns" :key="column.key">
              <slot :name="`cell-${column.key}`" :item="item" :value="item[column.key]">
                {{ formatCellValue(item[column.key], column) }}
              </slot>
            </td>
            <td v-if="$slots.actions" class="actions-cell">
              <slot name="actions" :item="item" />
            </td>
          </tr>
        </tbody>
      </table>
      
      <div v-if="showPagination && totalPages > 1" class="table-pagination">
        <div class="pagination-info">
          Affichage de {{ rangeStart }} à {{ rangeEnd }} sur {{ total }} éléments
        </div>
        
        <div class="pagination-controls">
          <BaseButton 
            size="small" 
            variant="outline" 
            :disabled="currentPage === 1"
            @click="previousPage"
          >
            <FontAwesomeIcon icon="fa-solid fa-chevron-left" />
          </BaseButton>
          
          <span class="pagination-page">
            Page {{ currentPage }} sur {{ totalPages }}
          </span>
          
          <BaseButton 
            size="small" 
            variant="outline" 
            :disabled="currentPage === totalPages"
            @click="nextPage"
          >
            <FontAwesomeIcon icon="fa-solid fa-chevron-right" />
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import BaseButton from './BaseButton.vue'
import LoadingSpinner from './LoadingSpinner.vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  columns: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  itemsPerPage: {
    type: Number,
    default: 10
  },
  showPagination: {
    type: Boolean,
    default: true
  },
  striped: {
    type: Boolean,
    default: false
  },
  hover: {
    type: Boolean,
    default: true
  },
  emptyAction: {
    type: Object,
    default: null
  }
})

const currentPage = ref(1)
const sortBy = ref('')
const sortOrder = ref('asc')

const sortedData = computed(() => {
  if (!sortBy.value) return props.data
  
  return [...props.data].sort((a, b) => {
    let modifier = sortOrder.value === 'asc' ? 1 : -1
    const aValue = a[sortBy.value]
    const bValue = b[sortBy.value]
    
    if (aValue < bValue) return -1 * modifier
    if (aValue > bValue) return 1 * modifier
    return 0
  })
})

const total = computed(() => sortedData.value.length)
const totalPages = computed(() => Math.ceil(total.value / props.itemsPerPage))
const rangeStart = computed(() => ((currentPage.value - 1) * props.itemsPerPage) + 1)
const rangeEnd = computed(() => {
  const end = currentPage.value * props.itemsPerPage
  return end > total.value ? total.value : end
})

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * props.itemsPerPage
  const end = start + props.itemsPerPage
  return sortedData.value.slice(start, end)
})

const tableClasses = computed(() => [
  'base-table__table',
  {
    'base-table__table--striped': props.striped,
    'base-table__table--hover': props.hover
  }
])

const handleSort = (key) => {
  if (sortBy.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortBy.value = key
    sortOrder.value = 'asc'
  }
  currentPage.value = 1
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}

const previousPage = () => {
  if (currentPage.value > 1) currentPage.value--
}

const formatCellValue = (value, column) => {
  if (column.formatter) {
    return column.formatter(value)
  }
  
  if (value === null || value === undefined) {
    return '-'
  }
  
  return value
}
</script>

<style lang="scss" scoped>
.base-table {
  position: relative;
  min-height: 200px;
}

.table-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xxl);
  color: var(--text-light);
  gap: var(--spacing-md);
}

.table-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xxl);
  color: var(--text-light);
  text-align: center;
  gap: var(--spacing-md);
  
  .empty-icon {
    font-size: 3rem;
    margin-bottom: var(--spacing-md);
    opacity: 0.5;
  }
}

.table-container {
  background: var(--white);
  border-radius: var(--border-radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.base-table__table {
  width: 100%;
  border-collapse: collapse;
  background: var(--white);
  
  th, td {
    padding: 12px 15px;
    text-align: left;
    border-bottom: 1px solid var(--border);
  }
  
  th {
    background: var(--secondary);
    font-weight: var(--font-weight-semibold);
    color: var(--medical);
    position: relative;
    
    &.sortable {
      cursor: pointer;
      user-select: none;
      
      &:hover {
        background: var(--gray-200);
      }
    }
    
    &.sorted {
      background: var(--medical-light);
      color: var(--white);
      
      .sort-icon {
        opacity: 1;
      }
    }
  }
  
  .th-content {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
  }
  
  .sort-icon {
    opacity: 0.5;
    transition: opacity var(--transition-base);
    font-size: var(--font-size-sm);
  }
  
  .actions-header {
    width: 120px;
    text-align: center;
  }
  
  .actions-cell {
    text-align: center;
    white-space: nowrap;
    
    :deep(.base-button) {
      margin: 0 var(--spacing-xs);
    }
  }
  
  // Variants
  &--striped {
    tbody tr:nth-child(even) {
      background: var(--gray-100);
    }
  }
  
  &--hover {
    tbody tr:hover {
      background: var(--gray-200);
    }
  }
}

.table-pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-lg);
  border-top: 1px solid var(--border);
  background: var(--gray-100);
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: var(--spacing-md);
  }
}

.pagination-info {
  color: var(--text-light);
  font-size: var(--font-size-sm);
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.pagination-page {
  font-weight: var(--font-weight-medium);
  color: var(--text);
}
</style>