 
<template>
  <BaseCard class="calendar-view" :padding="'medium'">
    <div class="calendar-header">
      <div class="calendar-title">
        <h3>{{ title }}</h3>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      
      <div class="calendar-controls">
        <BaseButton 
          size="small" 
          variant="outline" 
          @click="changeView('month')"
          :class="{ 'active': currentView === 'month' }"
        >
          Mois
        </BaseButton>
        <BaseButton 
          size="small" 
          variant="outline" 
          @click="changeView('agendaWeek')"
          :class="{ 'active': currentView === 'agendaWeek' }"
        >
          Semaine
        </BaseButton>
        <BaseButton 
          size="small" 
          variant="outline" 
          @click="changeView('agendaDay')"
          :class="{ 'active': currentView === 'agendaDay' }"
        >
          Jour
        </BaseButton>
        
        <div class="calendar-navigation">
          <BaseButton 
            size="small" 
            variant="outline" 
            @click="navigate('prev')"
          >
            <FontAwesomeIcon icon="fa-solid fa-chevron-left" />
          </BaseButton>
          
          <span class="calendar-current-date">
            {{ currentDateText }}
          </span>
          
          <BaseButton 
            size="small" 
            variant="outline" 
            @click="navigate('next')"
          >
            <FontAwesomeIcon icon="fa-solid fa-chevron-right" />
          </BaseButton>
          
          <BaseButton 
            size="small" 
            variant="outline" 
            @click="navigate('today')"
          >
            Aujourd'hui
          </BaseButton>
        </div>
        
        <BaseButton 
          v-if="showExport" 
          size="small" 
          variant="outline-medical"
          @click="handleExport"
        >
          <FontAwesomeIcon icon="fa-solid fa-download" />
          Exporter
        </BaseButton>
      </div>
    </div>
    
    <div class="calendar-container">
      <div ref="calendarEl" class="calendar"></div>
    </div>
    
    <!-- Event Details Modal -->
    <BaseModal
      v-model="showEventModal"
      :title="selectedEvent?.title || 'Détails de l\'événement'"
      size="medium"
    >
      <div v-if="selectedEvent" class="event-details">
        <div class="event-header">
          <StatusBadge :status="getEventStatus(selectedEvent)" />
          <span class="event-time">
            {{ formatEventTime(selectedEvent) }}
          </span>
        </div>
        
        <div class="event-info">
          <div class="info-item">
            <label>Type:</label>
            <span>{{ selectedEvent.type || 'Stage' }}</span>
          </div>
          
          <div v-if="selectedEvent.location" class="info-item">
            <label>Lieu:</label>
            <span>{{ selectedEvent.location }}</span>
          </div>
          
          <div v-if="selectedEvent.description" class="info-item">
            <label>Description:</label>
            <p>{{ selectedEvent.description }}</p>
          </div>
          
          <div v-if="selectedEvent.participants" class="info-item">
            <label>Participants:</label>
            <div class="participants-list">
              <span 
                v-for="participant in selectedEvent.participants" 
                :key="participant"
                class="participant-tag"
              >
                {{ participant }}
              </span>
            </div>
          </div>
        </div>
        
        <div class="event-actions">
          <BaseButton 
            v-if="selectedEvent.editable" 
            variant="outline" 
            @click="handleEditEvent"
          >
            <FontAwesomeIcon icon="fa-solid fa-edit" />
            Modifier
          </BaseButton>
          
          <BaseButton 
            variant="medical"
            @click="showEventModal = false"
          >
            Fermer
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </BaseCard>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import $ from 'jquery'
import 'fullcalendar/dist/fullcalendar.min.css'
import 'fullcalendar'
import 'fullcalendar/dist/locale/fr'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { formatDate, formatDateRange } from '@/utils/helpers/dateFormatter'

const props = defineProps({
  events: {
    type: Array,
    default: () => []
  },
  title: {
    type: String,
    default: 'Calendrier'
  },
  subtitle: {
    type: String,
    default: ''
  },
  editable: {
    type: Boolean,
    default: false
  },
  selectable: {
    type: Boolean,
    default: false
  },
  showExport: {
    type: Boolean,
    default: true
  },
  initialView: {
    type: String,
    default: 'month'
  },
  height: {
    type: String,
    default: 'auto'
  }
})

const emit = defineEmits([
  'event-click',
  'event-update',
  'date-select',
  'view-change',
  'export'
])

const calendarEl = ref(null)
let calendar = null
const currentView = ref(props.initialView)
const selectedEvent = ref(null)
const showEventModal = ref(false)

const currentDateText = computed(() => {
  if (!calendar) return ''
  const currentDate = calendar.fullCalendar('getDate')
  return formatDate(currentDate, 'MMMM yyyy')
})

onMounted(() => {
  initializeCalendar()
})

onUnmounted(() => {
  if (calendar) {
    $(calendarEl.value).fullCalendar('destroy')
  }
})

const initializeCalendar = () => {
  if (!calendarEl.value) return

  calendar = $(calendarEl.value).fullCalendar({
    locale: 'fr',
    header: false, // We use our own header
    defaultView: currentView.value,
    height: props.height,
    editable: props.editable,
    selectable: props.selectable,
    events: props.events.map(event => ({
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      color: event.color || getEventColor(event.type),
      textColor: '#ffffff',
      description: event.description,
      location: event.location,
      type: event.type,
      participants: event.participants,
      editable: event.editable !== false && props.editable,
      extendedProps: event
    })),
    
    // Event handlers
    eventClick: (calEvent, jsEvent, view) => {
      selectedEvent.value = calEvent
      showEventModal.value = true
      emit('event-click', calEvent, jsEvent, view)
    },
    
    eventDrop: (event, delta, revertFunc, jsEvent, ui, view) => {
      if (props.editable) {
        emit('event-update', {
          id: event.id,
          start: event.start.format(),
          end: event.end ? event.end.format() : null
        })
      } else {
        revertFunc()
      }
    },
    
    eventResize: (event, delta, revertFunc, jsEvent, ui, view) => {
      if (props.editable) {
        emit('event-update', {
          id: event.id,
          start: event.start.format(),
          end: event.end.format()
        })
      } else {
        revertFunc()
      }
    },
    
    select: (start, end, jsEvent, view) => {
      if (props.selectable) {
        emit('date-select', {
          start: start.format(),
          end: end.format()
        })
      }
    },
    
    viewRender: (view, element) => {
      currentView.value = view.name
      emit('view-change', view.name)
    },
    
    // Customizations
    timeFormat: 'HH:mm',
    displayEventTime: true,
    eventLimit: true,
    slotDuration: '00:30:00',
    slotLabelFormat: 'HH:mm',
    allDaySlot: true,
    nowIndicator: true,
    
    // Business hours
    businessHours: {
      start: '08:00',
      end: '18:00',
      dow: [1, 2, 3, 4, 5] // Monday to Friday
    }
  })
}

const getEventColor = (type) => {
  const colors = {
    stage: '#2a7a5c',
    cours: '#2c5aa0',
    examen: '#dc3545',
    reunion: '#ff6b00',
    congé: '#6c757d',
    entretien: '#17a2b8',
    default: '#2a7a5c'
  }
  return colors[type] || colors.default
}

const getEventStatus = (event) => {
  const now = new Date()
  const start = new Date(event.start)
  const end = event.end ? new Date(event.end) : null
  
  if (end && end < now) return 'completed'
  if (start <= now && (!end || end >= now)) return 'inprogress'
  return 'pending'
}

const formatEventTime = (event) => {
  if (event.allDay) {
    return 'Toute la journée'
  }
  
  if (event.end) {
    return `${formatDate(event.start, 'HH:mm')} - ${formatDate(event.end, 'HH:mm')}`
  }
  
  return formatDate(event.start, 'HH:mm')
}

const changeView = (view) => {
  currentView.value = view
  if (calendar) {
    $(calendarEl.value).fullCalendar('changeView', view)
  }
}

const navigate = (direction) => {
  if (!calendar) return
  
  switch (direction) {
    case 'prev':
      $(calendarEl.value).fullCalendar('prev')
      break
    case 'next':
      $(calendarEl.value).fullCalendar('next')
      break
    case 'today':
      $(calendarEl.value).fullCalendar('today')
      break
  }
}

const handleExport = () => {
  emit('export', {
    view: currentView.value,
    date: calendar ? calendar.fullCalendar('getDate') : new Date()
  })
}

const handleEditEvent = () => {
  // Emit edit event and close modal
  emit('event-update', { ...selectedEvent.value, action: 'edit' })
  showEventModal.value = false
}

// Watch for events changes
watch(() => props.events, (newEvents) => {
  if (calendar) {
    $(calendarEl.value).fullCalendar('removeEvents')
    $(calendarEl.value).fullCalendar('addEventSource', newEvents)
    $(calendarEl.value).fullCalendar('rerenderEvents')
  }
}, { deep: true })
</script>

<style lang="scss" scoped>
.calendar-view {
  .calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: var(--spacing-lg);
    flex-wrap: wrap;
    gap: var(--spacing-md);
    
    @media (max-width: 768px) {
      flex-direction: column;
    }
  }
  
  .calendar-title {
    h3 {
      margin: 0 0 var(--spacing-xs);
      color: var(--medical);
    }
    
    p {
      margin: 0;
      color: var(--text-light);
      font-size: var(--font-size-sm);
    }
  }
  
  .calendar-controls {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    flex-wrap: wrap;
    
    @media (max-width: 768px) {
      justify-content: center;
    }
    
    .base-button.active {
      background: var(--medical);
      color: var(--white);
      border-color: var(--medical);
    }
  }
  
  .calendar-navigation {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    margin: 0 var(--spacing-md);
    
    @media (max-width: 768px) {
      margin: 0;
    }
  }
  
  .calendar-current-date {
    font-weight: var(--font-weight-semibold);
    color: var(--medical);
    min-width: 120px;
    text-align: center;
  }
  
  .calendar-container {
    background: var(--white);
    border-radius: var(--border-radius-md);
    overflow: hidden;
    
    .calendar {
      min-height: 600px;
    }
  }
}

.event-details {
  .event-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-lg);
    padding-bottom: var(--spacing-md);
    border-bottom: 1px solid var(--border);
  }
  
  .event-time {
    color: var(--text-light);
    font-size: var(--font-size-sm);
  }
  
  .event-info {
    .info-item {
      margin-bottom: var(--spacing-md);
      
      label {
        font-weight: var(--font-weight-semibold);
        color: var(--text);
        display: block;
        margin-bottom: var(--spacing-xs);
      }
      
      p {
        margin: var(--spacing-xs) 0 0;
        color: var(--text-light);
        line-height: 1.5;
      }
    }
  }
  
  .participants-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-xs);
    margin-top: var(--spacing-xs);
  }
  
  .participant-tag {
    background: var(--gray-100);
    padding: 4px 8px;
    border-radius: var(--border-radius);
    font-size: var(--font-size-sm);
    color: var(--text-light);
  }
  
  .event-actions {
    display: flex;
    gap: var(--spacing-md);
    justify-content: flex-end;
    margin-top: var(--spacing-xl);
    padding-top: var(--spacing-lg);
    border-top: 1px solid var(--border);
  }
}

// FullCalendar customizations
:deep(.fc) {
  .fc-toolbar {
    display: none; // We use our own header
  }
  
  .fc-event {
    border: none;
    padding: 2px 4px;
    font-size: var(--font-size-sm);
    border-radius: var(--border-radius);
  }
  
  .fc-day-grid-event .fc-content {
    white-space: normal;
  }
  
  .fc-time-grid-event .fc-content {
    padding: 2px 4px;
  }
  
  .fc-day-header {
    background: var(--secondary);
    color: var(--medical);
    font-weight: var(--font-weight-semibold);
    padding: 8px;
  }
  
  .fc-today {
    background: rgba(var(--medical), 0.05) !important;
  }
  
  .fc-button {
    background: var(--white);
    border: 1px solid var(--border);
    color: var(--text);
    
    &.fc-state-active {
      background: var(--medical);
      color: var(--white);
      border-color: var(--medical);
    }
  }
}
</style>