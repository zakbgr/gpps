 
// Date formatting and manipulation utilities
import { format, formatDistance, formatRelative, parseISO, isValid } from 'date-fns'
import { fr } from 'date-fns/locale'

export const DATE_FORMATS = {
  SHORT: 'dd/MM/yyyy',
  LONG: 'dd MMMM yyyy',
  TIME: 'HH:mm',
  DATETIME: 'dd/MM/yyyy HH:mm',
  DATETIME_LONG: 'dd MMMM yyyy à HH:mm',
  ISO: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"
}

/**
 * Format date with French locale
 */
export const formatDate = (date, pattern = DATE_FORMATS.SHORT) => {
  if (!date) return ''
  
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  
  if (!isValid(dateObj)) {
    console.warn('Invalid date:', date)
    return ''
  }
  
  return format(dateObj, pattern, { locale: fr })
}

/**
 * Format date as relative time (e.g., "2 days ago")
 */
export const formatRelativeTime = (date) => {
  if (!date) return ''
  
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  
  if (!isValid(dateObj)) {
    console.warn('Invalid date:', date)
    return ''
  }
  
  return formatDistance(dateObj, new Date(), {
    addSuffix: true,
    locale: fr
  })
}

/**
 * Format date range
 */
export const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return ''
  
  const start = typeof startDate === 'string' ? parseISO(startDate) : startDate
  const end = typeof endDate === 'string' ? parseISO(endDate) : endDate
  
  if (!isValid(start) || !isValid(end)) {
    console.warn('Invalid date range:', startDate, endDate)
    return ''
  }
  
  if (format(start, 'yyyy-MM') === format(end, 'yyyy-MM')) {
    return `du ${format(start, 'dd')} au ${format(end, 'dd MMMM yyyy', { locale: fr })}`
  } else {
    return `du ${format(start, 'dd MMMM yyyy', { locale: fr })} au ${format(end, 'dd MMMM yyyy', { locale: fr })}`
  }
}

/**
 * Check if date is in the past
 */
export const isPastDate = (date) => {
  if (!date) return false
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return isValid(dateObj) && dateObj < new Date()
}

/**
 * Check if date is in the future
 */
export const isFutureDate = (date) => {
  if (!date) return false
  const dateObj = typeof date === 'string' ? parseISO(date) : date
  return isValid(dateObj) && dateObj > new Date()
}

/**
 * Get age from birth date
 */
export const getAge = (birthDate) => {
  if (!birthDate) return null
  const birth = typeof birthDate === 'string' ? parseISO(birthDate) : birthDate
  if (!isValid(birth)) return null
  
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  
  return age
}

/**
 * Add days to a date
 */
export const addDays = (date, days) => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

/**
 * Check if two dates are the same day
 */
export const isSameDay = (date1, date2) => {
  if (!date1 || !date2) return false
  const d1 = typeof date1 === 'string' ? parseISO(date1) : date1
  const d2 = typeof date2 === 'string' ? parseISO(date2) : date2
  return format(d1, 'yyyy-MM-dd') === format(d2, 'yyyy-MM-dd')
}