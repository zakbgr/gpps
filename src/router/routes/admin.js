import AdminLayout from '@/layouts/AdminLayout.vue'
import { USER_ROLES } from '@/utils/constants/roles'

export default [
  {
    path: '/admin',
    component: AdminLayout,
    meta: { 
      requiresAuth: true, 
      role: [USER_ROLES.FACULTY_ADMIN, USER_ROLES.SUPER_ADMIN] 
    },
    children: [
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: () => import('@/views/faculty-admin/Dashboard.vue'), // ← UPDATED PATH
        meta: { 
          title: 'Dashboard - Administrator',
          breadcrumb: 'Dashboard'
        }
      },
      {
        path: 'users',
        name: 'admin-users',
        component: () => import('@/views/super-admin/System/UserManagement.vue'), // ← UPDATED PATH
        meta: { 
          title: 'User Management',
          breadcrumb: 'Users'
        }
      },
      {
        path: 'users/:id',
        name: 'admin-user-details',
        component: () => import('@/views/super-admin/System/UserDetails.vue'), // ← UPDATED PATH
        meta: { 
          title: 'User Details',
          breadcrumb: 'User Details'
        }
      },
      {
        path: 'offers/validation',
        name: 'admin-offer-validation',
        component: () => import('@/views/faculty-admin/Offers/OfferValidation.vue'), // ← UPDATED PATH
        meta: { 
          title: 'Offer Validation',
          breadcrumb: 'Offer Validation'
        }
      },
      {
        path: 'assignments/auto',
        name: 'admin-auto-assignment',
        component: () => import('@/views/faculty-admin/Assignments/AutoAssignment.vue'), // ← UPDATED PATH
        meta: { 
          title: 'Auto Assignment',
          breadcrumb: 'Auto Assignment'
        }
      },
      {
        path: 'assignments/manual',
        name: 'admin-manual-assignment',
        component: () => import('@/views/faculty-admin/Assignments/ManualAssignment.vue'), // ← UPDATED PATH
        meta: { 
          title: 'Manual Assignment',
          breadcrumb: 'Manual Assignment'
        }
      },
      {
        path: 'assignments/board',
        name: 'admin-assignment-board',
        component: () => import('@/views/faculty-admin/Assignments/AssignmentBoard.vue'), // ← UPDATED PATH
        meta: { 
          title: 'Assignment Board',
          breadcrumb: 'Assignment Board'
        }
      },
      {
        path: 'reports/statistics',
        name: 'admin-statistics',
        component: () => import('@/views/faculty-admin/Reports/Statistics.vue'), // ← UPDATED PATH
        meta: { 
          title: 'Statistics & Reports',
          breadcrumb: 'Statistics'
        }
      },
      {
        path: 'reports/kpi',
        name: 'admin-kpi-dashboard',
        component: () => import('@/views/faculty-admin/Reports/KpiDashboard.vue'), // ← UPDATED PATH
        meta: { 
          title: 'KPI Dashboard',
          breadcrumb: 'KPI Dashboard'
        }
      },
      {
        path: 'settings',
        name: 'admin-settings',
        component: () => import('@/views/super-admin/System/SystemSettings.vue'), // ← UPDATED PATH
        meta: { 
          title: 'System Settings',
          breadcrumb: 'Settings',
          role: USER_ROLES.SUPER_ADMIN
        }
      }
    ]
  }
]