import StudentLayout from '@/layouts/StudentLayout.vue'
import { USER_ROLES } from '@/utils/constants/roles'

export default [
  {
    path: '/student',
    component: StudentLayout,
    meta: { 
      requiresAuth: true, 
      role: USER_ROLES.STUDENT 
    },
    children: [
      {
        path: 'dashboard',
        name: 'student-dashboard',
        component: () => import('@/views/student/Dashboard.vue'),
        meta: { 
          title: 'Tableau de bord - Étudiant',
          breadcrumb: 'Tableau de bord'
        }
      },
      {
        path: 'offers',
        name: 'student-offers',
        component: () => import('@/views/student/Offers/OfferList.vue'),
        meta: { 
          title: 'Offres de stage',
          breadcrumb: 'Offres'
        }
      },
      {
        path: 'offers/:id',
        name: 'student-offer-details',
        component: () => import('@/views/student/Offers/OfferDetails.vue'),
        meta: { 
          title: `Détails de l'offre`,
          breadcrumb: 'Détails'
        }
      },
      {
        path: 'applications',
        name: 'student-applications',
        component: () => import('@/views/student/Applications/ApplicationList.vue'),
        meta: { 
          title: 'Mes candidatures',
          breadcrumb: 'Candidatures'
        }
      },
      {
        path: 'applications/:id',
        name: 'student-application-details',
        component: () => import('@/views/student/Applications/ApplicationDetails.vue'),
        meta: { 
          title: 'Détails de la candidature',
          breadcrumb: 'Détails'
        }
      },
      {
        path: 'internships',
        name: 'student-internships',
        component: () => import('@/views/student/Internships/InternshipList.vue'),
        meta: { 
          title: 'Mes stages',
          breadcrumb: 'Stages'
        }
      },
      {
        path: 'documents',
        name: 'student-documents',
        component: () => import('@/views/student/Documents/DocumentList.vue'),
        meta: { 
          title: 'Mes documents',
          breadcrumb: 'Documents'
        }
      },
      {
        path: 'evaluations',
        name: 'student-evaluations',
        component: () => import('@/views/student/Evaluations/EvaluationList.vue'),
        meta: { 
          title: 'Mes évaluations',
          breadcrumb: 'Évaluations'
        }
      },
      {
        path: 'profile',
        name: 'student-profile',
        component: () => import('@/views/student/Profile.vue'),
        meta: { 
          title: 'Mon profil',
          breadcrumb: 'Profil'
        }
      }
    ]
  }
]