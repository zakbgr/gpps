// User roles and permissions
export const USER_ROLES = {
  STUDENT: 'student',
  HOSPITAL_ADMIN: 'hospital_admin',
  FACULTY_ADMIN: 'faculty_admin',
  SUPER_ADMIN: 'super_admin',
  SUPERVISOR: 'supervisor'
}

export const ROLE_HIERARCHY = {
  [USER_ROLES.STUDENT]: 1,
  [USER_ROLES.SUPERVISOR]: 2,
  [USER_ROLES.HOSPITAL_ADMIN]: 3,
  [USER_ROLES.FACULTY_ADMIN]: 4,
  [USER_ROLES.SUPER_ADMIN]: 5
}

// Updated French labels
export const ROLE_LABELS = {
  [USER_ROLES.STUDENT]: 'Étudiant',
  [USER_ROLES.HOSPITAL_ADMIN]: 'Administrateur Hospitalier',
  [USER_ROLES.FACULTY_ADMIN]: 'Administrateur Faculté',
  [USER_ROLES.SUPER_ADMIN]: 'Administrateur Système',
  [USER_ROLES.SUPERVISOR]: 'Encadrant Médical'
}

// Route permissions
export const ROLE_ROUTES = {
  [USER_ROLES.STUDENT]: [
    '/student',
    '/profile',
    '/notifications',
    '/messages'
  ],
  [USER_ROLES.HOSPITAL_ADMIN]: [
    '/hospital',
    '/profile',
    '/notifications',
    '/messages'
  ],
  [USER_ROLES.FACULTY_ADMIN]: [
    '/admin',
    '/profile',
    '/notifications',
    '/messages'
  ],
  [USER_ROLES.SUPER_ADMIN]: [
    '/admin',
    '/profile',
    '/notifications',
    '/messages',
    '/system'
  ],
  [USER_ROLES.SUPERVISOR]: [
    '/hospital',
    '/profile',
    '/notifications',
    '/messages'
  ]
}

// Default routes for each role
export const DEFAULT_ROUTES = {
  [USER_ROLES.STUDENT]: '/student/dashboard',
  [USER_ROLES.HOSPITAL_ADMIN]: '/hospital/dashboard',
  [USER_ROLES.FACULTY_ADMIN]: '/admin/dashboard',
  [USER_ROLES.SUPER_ADMIN]: '/admin/dashboard',
  [USER_ROLES.SUPERVISOR]: '/hospital/dashboard'
}

// Check if user has required role
export const hasRole = (userRole, requiredRole) => {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

// Check if user has any of the required roles
export const hasAnyRole = (userRole, requiredRoles) => {
  return requiredRoles.some(role => hasRole(userRole, role))
}

// Get user's default route based on role
export const getUserDefaultRoute = (userRole) => {
  return DEFAULT_ROUTES[userRole] || '/dashboard'
}