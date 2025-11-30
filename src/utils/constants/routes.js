 
import { USER_ROLES } from './roles'

// Route configuration
export const ROUTE_NAMES = {
  LOGIN: 'login',
  REGISTER: 'register',
  FORGOT_PASSWORD: 'forgot-password',
  
  // Student routes
  STUDENT_DASHBOARD: 'student-dashboard',
  STUDENT_OFFERS: 'student-offers',
  STUDENT_OFFER_DETAILS: 'student-offer-details',
  STUDENT_APPLICATIONS: 'student-applications',
  STUDENT_APPLICATION_CREATE: 'student-application-create',
  STUDENT_APPLICATION_DETAILS: 'student-application-details',
  STUDENT_SCHEDULE: 'student-schedule',
  STUDENT_EVALUATIONS: 'student-evaluations',
  
  // Hospital routes
  HOSPITAL_DASHBOARD: 'hospital-dashboard',
  HOSPITAL_OFFERS: 'hospital-offers',
  HOSPITAL_OFFER_FORM: 'hospital-offer-form',
  HOSPITAL_OFFER_MANAGE: 'hospital-offer-manage',
  HOSPITAL_CALENDAR: 'hospital-calendar',
  HOSPITAL_AVAILABILITY: 'hospital-availability',
  HOSPITAL_EVALUATIONS: 'hospital-evaluations',
  HOSPITAL_EVALUATION_FORM: 'hospital-evaluation-form',
  
  // Admin routes
  ADMIN_DASHBOARD: 'admin-dashboard',
  ADMIN_USERS: 'admin-users',
  ADMIN_USER_DETAILS: 'admin-user-details',
  ADMIN_OFFER_VALIDATION: 'admin-offer-validation',
  ADMIN_AUTO_ASSIGNMENT: 'admin-auto-assignment',
  ADMIN_MANUAL_ASSIGNMENT: 'admin-manual-assignment',
  ADMIN_ASSIGNMENT_BOARD: 'admin-assignment-board',
  ADMIN_STATISTICS: 'admin-statistics',
  ADMIN_KPI_DASHBOARD: 'admin-kpi-dashboard',
  ADMIN_SETTINGS: 'admin-settings',
  
  // Shared routes
  PROFILE: 'profile',
  NOTIFICATIONS: 'notifications',
  MESSAGES: 'messages'
}

// Route meta configuration
export const ROUTE_META = {
  REQUIRES_AUTH: 'requiresAuth',
  REQUIRED_ROLE: 'requiredRole',
  TITLE: 'title',
  BREADCRUMB: 'breadcrumb'
}

// Default page titles
export const PAGE_TITLES = {
  [ROUTE_NAMES.LOGIN]: 'Login - Medical Internship Platform',
  [ROUTE_NAMES.STUDENT_DASHBOARD]: 'Dashboard - Student',
  [ROUTE_NAMES.HOSPITAL_DASHBOARD]: 'Dashboard - Hospital',
  [ROUTE_NAMES.ADMIN_DASHBOARD]: 'Dashboard - Administrator',
  [ROUTE_NAMES.PROFILE]: 'My Profile'
}