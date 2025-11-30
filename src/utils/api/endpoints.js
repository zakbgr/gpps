// API endpoints configuration
const ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/auth/login/',
    REGISTER: '/auth/register/',
    LOGOUT: '/auth/logout/',
    REFRESH: '/auth/token/refresh/',
    VERIFY: '/auth/token/verify/',
    FORGOT_PASSWORD: '/auth/password/reset/',
    RESET_PASSWORD: '/auth/password/reset/confirm/',
  },
  
  // Users & Profiles
  USERS: {
    BASE: '/users/',
    PROFILE: '/users/profile/',
    ME: '/users/me/',
    ROLES: '/users/roles/',
  },
  
  // Django Models Endpoints
  DOYENS: {
    BASE: '/doyens/',
  },
  
  ESTABLISHMENTS: {
    BASE: '/establishments/',
  },
  
  HOSPITAL_SERVICES: {
    BASE: '/hospital-services/',
    BY_ESTABLISHMENT: '/hospital-services/by-establishment/',
  },
  
  DOCTORS: {
    BASE: '/doctors/',
    BY_SERVICE: '/doctors/by-service/',
    SERVICE_HEADS: '/doctors/service-heads/',
  },
  
  STUDENTS: {
    BASE: '/students/',
    PROFILE: '/students/profile/',
    DOCUMENTS: '/students/documents/',
  },
  
  DOCUMENTS: {
    BASE: '/documents/',
    UPLOAD: '/documents/upload/',
  },
  
  INTERNSHIP_ANNOUNCEMENTS: {
    BASE: '/internship-announcements/',
    ACTIVE: '/internship-announcements/active/',
    BY_ESTABLISHMENT: '/internship-announcements/by-establishment/',
    BY_SERVICE: '/internship-announcements/by-service/',
    VALIDATION: '/internship-announcements/validation/',
    SEARCH: '/internship-announcements/search/',
  },
  
  CANDIDACIES: {
    BASE: '/candidacies/',
    MY_CANDIDACIES: '/candidacies/my/',
    BY_ANNOUNCEMENT: '/candidacies/by-announcement/',
    STATUS: '/candidacies/status/',
    STATS: '/candidacies/stats/',
  },
  
  INTERNSHIPS: {
    BASE: '/internships/',
    MY_INTERNSHIPS: '/internships/my/',
    BY_STUDENT: '/internships/by-student/',
    BY_DOCTOR: '/internships/by-doctor/',
    STATUS: '/internships/status/',
  },
  
  EVALUATIONS: {
    BASE: '/evaluations/',
    BY_INTERNSHIP: '/evaluations/by-internship/',
    BY_DOCTOR: '/evaluations/by-doctor/',
    BY_STUDENT: '/evaluations/by-student/',
    TEMPLATES: '/evaluations/templates/',
  },
  
  // Assignments
  ASSIGNMENTS: {
    BASE: '/assignments/',
    AUTO_ASSIGN: '/assignments/auto/',
    MANUAL: '/assignments/manual/',
    CONFLICTS: '/assignments/conflicts/',
  },
  
  // Notifications
  NOTIFICATIONS: {
    BASE: '/notifications/',
    UNREAD_COUNT: '/notifications/unread-count/',
    MARK_READ: '/notifications/mark-read/',
    MARK_ALL_READ: '/notifications/mark-all-read/',
  },
  
  // Reports
  REPORTS: {
    BASE: '/reports/',
    STATISTICS: '/reports/statistics/',
    KPI: '/reports/kpi/',
  },
};

// Helper function to replace path parameters
const buildUrl = (endpoint, params = {}) => {
  let url = endpoint;
  Object.keys(params).forEach(key => {
    url = url.replace(`{${key}}`, params[key]);
  });
  return url;
};

// Export individual endpoints for easy access
const AUTH_ENDPOINTS = ENDPOINTS.AUTH;
const USER_ENDPOINTS = ENDPOINTS.USERS;
const DOYEN_ENDPOINTS = ENDPOINTS.DOYENS;
const ESTABLISHMENT_ENDPOINTS = ENDPOINTS.ESTABLISHMENTS;
const HOSPITAL_SERVICE_ENDPOINTS = ENDPOINTS.HOSPITAL_SERVICES;
const DOCTOR_ENDPOINTS = ENDPOINTS.DOCTORS;
const STUDENT_ENDPOINTS = ENDPOINTS.STUDENTS;
const DOCUMENT_ENDPOINTS = ENDPOINTS.DOCUMENTS;
const INTERNSHIP_ANNOUNCEMENT_ENDPOINTS = ENDPOINTS.INTERNSHIP_ANNOUNCEMENTS;
const CANDIDACY_ENDPOINTS = ENDPOINTS.CANDIDACIES;
const INTERNSHIP_ENDPOINTS = ENDPOINTS.INTERNSHIPS;
const EVALUATION_ENDPOINTS = ENDPOINTS.EVALUATIONS;
const ASSIGNMENT_ENDPOINTS = ENDPOINTS.ASSIGNMENTS;
const NOTIFICATION_ENDPOINTS = ENDPOINTS.NOTIFICATIONS;
const REPORT_ENDPOINTS = ENDPOINTS.REPORTS;

export {
  ENDPOINTS,
  buildUrl,
  AUTH_ENDPOINTS,
  USER_ENDPOINTS,
  DOYEN_ENDPOINTS,
  ESTABLISHMENT_ENDPOINTS,
  HOSPITAL_SERVICE_ENDPOINTS,
  DOCTOR_ENDPOINTS,
  STUDENT_ENDPOINTS,
  DOCUMENT_ENDPOINTS,
  INTERNSHIP_ANNOUNCEMENT_ENDPOINTS,
  CANDIDACY_ENDPOINTS,
  INTERNSHIP_ENDPOINTS,
  EVALUATION_ENDPOINTS,
  ASSIGNMENT_ENDPOINTS,
  NOTIFICATION_ENDPOINTS,
  REPORT_ENDPOINTS
};