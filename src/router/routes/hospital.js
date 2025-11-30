import HospitalLayout from '@/layouts/HospitalLayout.vue'
import { USER_ROLES } from '@/utils/constants/roles'

export default [
  {
    path: '/hospital',
    component: HospitalLayout,
    meta: { 
      requiresAuth: true, 
      role: [USER_ROLES.SUPERVISOR, USER_ROLES.HOSPITAL_ADMIN] 
    },
    children: [
      {
        path: 'dashboard',
        name: 'hospital-dashboard',
        component: () => import('@/views/hospital/Dashboard.vue'),
        meta: { 
          title: 'Tableau de bord - Hôpital',
          breadcrumb: 'Tableau de bord'
        }
      }
    ]
  }
]
