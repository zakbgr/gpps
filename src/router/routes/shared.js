export default [
  {
    path: '/dashboard',
    name: 'dashboard',
    redirect: '/login' // Will be handled by router guard
  },
  {
    path: '/unauthorized',
    name: 'unauthorized',
    component: () => import('@/views/errors/Unauthorized.vue'),
    meta: {
      title: 'Accès non autorisé',
      requiresAuth: true
    }
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/shared/Profile.vue'),
    meta: {
      title: 'Mon profil',
      requiresAuth: true
    }
  }
]
