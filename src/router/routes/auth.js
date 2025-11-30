 
import AuthLayout from '@/layouts/AuthLayout.vue'

export default [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { 
      layout: AuthLayout,
      guestOnly: true,
      title: 'Login - Medical Internship Platform'
    }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/auth/Register.vue'),
    meta: { 
      layout: AuthLayout,
      guestOnly: true,
      title: 'Register - Medical Internship Platform'
    }
  },
  {
    path: '/forgot-password',
    name: 'forgot-password',
    component: () => import('@/views/auth/ForgotPassword.vue'),
    meta: { 
      layout: AuthLayout,
      guestOnly: true,
      title: 'Forgot Password - Medical Internship Platform'
    }
  },
  {
    path: '/reset-password',
    name: 'reset-password',
    component: () => import('@/views/auth/ResetPassword.vue'),
    meta: { 
      layout: AuthLayout,
      guestOnly: true,
      title: 'Reset Password - Medical Internship Platform'
    }
  }
]