<template>
  <span :class="['status-badge', `status-badge `]">
    {{ statusText }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    default: 'pending'
  }
})

const statusText = computed(() => {
  const statusMap = {
    'pending': 'En attente',
    'approved': 'Approuvé',
    'rejected': 'Rejeté',
    'accepted': 'Accepté',
    'completed': 'Terminé',
    'active': 'Actif',
    'draft': 'Brouillon',
    'published': 'Publié'
  }
  return statusMap[props.status] || props.status
})
</script>

<style scoped>
.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;
}

.status-badge--pending {
  background-color: #fff3cd;
  color: #856404;
  border: 1px solid #ffeaa7;
}

.status-badge--approved,
.status-badge--accepted,
.status-badge--published {
  background-color: #d1ecf1;
  color: #0c5460;
  border: 1px solid #b8daff;
}

.status-badge--active {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-badge--rejected {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.status-badge--completed {
  background-color: #e2e3e5;
  color: #383d41;
  border: 1px solid #d6d8db;
}

.status-badge--draft {
  background-color: #f8f9fa;
  color: #6c757d;
  border: 1px solid #dee2e6;
}
</style>
<template>
  <span :class="['status-badge', `status-badge--${status}`]">
    {{ statusText }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    default: 'pending'
  }
})

const statusText = computed(() => {
  const statusMap = {
    'pending': 'En attente',
    'approved': 'Approuvé',
    'rejected': 'Rejeté',
    'accepted': 'Accepté',
    'completed': 'Terminé',
    'active': 'Actif',
    'draft': 'Brouillon',
    'published': 'Publié'
  }
  return statusMap[props.status] || props.status
})
</script>

<style scoped>
.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;
}

.status-badge--pending {
  background-color: #fff3cd;
  color: #856404;
  border: 1px solid #ffeaa7;
}

.status-badge--approved,
.status-badge--accepted,
.status-badge--published {
  background-color: #d1ecf1;
  color: #0c5460;
  border: 1px solid #b8daff;
}

.status-badge--active {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-badge--rejected {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.status-badge--completed {
  background-color: #e2e3e5;
  color: #383d41;
  border: 1px solid #d6d8db;
}

.status-badge--draft {
  background-color: #f8f9fa;
  color: #6c757d;
  border: 1px solid #dee2e6;
}
</style>