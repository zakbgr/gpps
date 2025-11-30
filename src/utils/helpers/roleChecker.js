 
import { USER_ROLES, hasRole, hasAnyRole } from '@/utils/constants/roles'

/**
 * Check if user can access resource
 */
export const canAccess = (userRole, resource, action = 'view') => {
  const permissions = {
    [USER_ROLES.STUDENT]: {
      offers: ['view', 'apply'],
      applications: ['view', 'create', 'edit_own', 'delete_own'],
      evaluations: ['view_own', 'create_self'],
      schedule: ['view_own'],
      profile: ['view', 'edit_own']
    },
    [USER_ROLES.SUPERVISOR]: {
      offers: ['view'],
      applications: ['view_assigned'],
      evaluations: ['view_assigned', 'create', 'edit_assigned'],
      schedule: ['view_service', 'edit_availability'],
      profile: ['view', 'edit_own']
    },
    [USER_ROLES.HOSPITAL_ADMIN]: {
      offers: ['view', 'create', 'edit_own', 'delete_own', 'publish'],
      applications: ['view_hospital', 'update_status', 'schedule_interview'],
      evaluations: ['view_hospital', 'create', 'edit'],
      schedule: ['view_hospital', 'edit', 'manage'],
      users: ['view_hospital', 'create_supervisor'],
      profile: ['view', 'edit_own']
    },
    [USER_ROLES.FACULTY_ADMIN]: {
      offers: ['view', 'validate', 'statistics'],
      applications: ['view_all', 'export'],
      evaluations: ['view_all', 'export'],
      assignments: ['view', 'auto_assign', 'manual_assign'],
      schedule: ['view_all'],
      users: ['view', 'create', 'edit', 'delete'],
      reports: ['view', 'generate'],
      profile: ['view', 'edit_own']
    },
    [USER_ROLES.SUPER_ADMIN]: {
      offers: ['view', 'create', 'edit', 'delete', 'validate', 'statistics'],
      applications: ['view_all', 'export', 'bulk_actions'],
      evaluations: ['view_all', 'export'],
      assignments: ['view', 'auto_assign', 'manual_assign'],
      schedule: ['view_all', 'edit'],
      users: ['view', 'create', 'edit', 'delete', 'impersonate'],
      reports: ['view', 'generate', 'export'],
      system: ['view', 'configure', 'maintain'],
      profile: ['view', 'edit_own']
    }
  }

  return permissions[userRole]?.[resource]?.includes(action) || false
}

/**
 * Check if user can edit resource
 */
export const canEdit = (userRole, resource, resourceOwner = null, currentUser = null) => {
  if (!canAccess(userRole, resource, 'edit')) {
    return false
  }

  // Check ownership for student resources
  if (resourceOwner && currentUser) {
    if (userRole === USER_ROLES.STUDENT && resourceOwner !== currentUser) {
      return false
    }
  }

  return true
}

/**
 * Get user capabilities
 */
export const getUserCapabilities = (userRole) => {
  const capabilities = {
    canManageUsers: hasAnyRole(userRole, [USER_ROLES.FACULTY_ADMIN, USER_ROLES.SUPER_ADMIN]),
    canValidateOffers: hasAnyRole(userRole, [USER_ROLES.FACULTY_ADMIN, USER_ROLES.SUPER_ADMIN]),
    canRunAssignments: hasAnyRole(userRole, [USER_ROLES.FACULTY_ADMIN, USER_ROLES.SUPER_ADMIN]),
    canViewReports: hasAnyRole(userRole, [USER_ROLES.FACULTY_ADMIN, USER_ROLES.SUPER_ADMIN]),
    canManageSystem: userRole === USER_ROLES.SUPER_ADMIN,
    canCreateOffers: hasAnyRole(userRole, [USER_ROLES.HOSPITAL_ADMIN, USER_ROLES.SUPER_ADMIN]),
    canEvaluateStudents: hasAnyRole(userRole, [USER_ROLES.SUPERVISOR, USER_ROLES.HOSPITAL_ADMIN, USER_ROLES.FACULTY_ADMIN, USER_ROLES.SUPER_ADMIN])
  }

  return capabilities
}

/**
 * Filter data based on user role
 */
export const filterByRole = (data, userRole, context = {}) => {
  if (!data || !userRole) return data

  switch (userRole) {
    case USER_ROLES.STUDENT:
      return data.filter(item => 
        item.visible_to_students !== false &&
        (!item.start_date || new Date(item.start_date) > new Date())
      )
      
    case USER_ROLES.HOSPITAL_ADMIN:
      return data.filter(item => 
        item.hospital_id === context.hospitalId
      )
      
    case USER_ROLES.SUPERVISOR:
      return data.filter(item => 
        item.service_id === context.serviceId
      )
      
    default:
      return data
  }
}