<template>
  <div id="login-page" class="login-container">
    <div class="login-left">
      <div class="login-form">
        <div class="login-logo">
          <i class="fas fa-stethoscope"></i>
          <h1>StagesMédicaux</h1>
          
        </div>


        <form @submit.prevent="handleLogin" class="login-form-content">
          <div class="form-group">
            <label for="login-email">Adresse email ou Numéro étudiant</label>
            <BaseInput
              v-model="form.email"
              type="text"
              id="login-email"
              placeholder="Utilisez les comptes démo ci-dessous"
              :error="errors.email"
              @blur="validateField('email')"
              required
            />
          </div>

          <div class="form-group">
            <label for="login-password">Mot de passe</label>
            <BaseInput
              v-model="form.password"
              type="password"
              id="login-password"
              placeholder="password123"
              :error="errors.password"
              @blur="validateField('password')"
              required
            />
          </div>

          <BaseButton
            type="submit"
            variant="medical"
            :loading="loading"
            :disabled="!isFormValid"
            block
            class="btn-login"
          >
            Se connecter
          </BaseButton>
        </form>

      

        <div class="register-section">
          <p class="register-text">Pas encore de compte ?</p>
          <BaseButton
            type="button"
            variant="outline"
            @click="goToRegister"
            block
          >
            Créer un compte
          </BaseButton>
        </div>

        <!-- Success Message -->
        <div class="login-success" v-if="successMessage">
          <span class="success-icon">✓</span>
          {{ successMessage }}
        </div>
        
        <!-- Error Message -->
        <div class="login-error" v-if="error">
          <span class="error-icon">✗</span>
          {{ error }}
        </div>
      </div>
    </div>

    <div class="login-right">
      <div class="login-features">
        <h2>Bienvenue sur la plateforme</h2>
        <p>Gestion centralisée des stages médicaux pour la Wilaya de Boumerdès</p>
        
        <ul class="feature-list">
          <li><i class="fas fa-check-circle"></i> Gestion simplifiée des stages</li>
          <li><i class="fas fa-check-circle"></i> Candidatures en ligne</li>
          <li><i class="fas fa-check-circle"></i> Évaluations numériques</li>
          <li><i class="fas fa-check-circle"></i> Planning interactif</li>
          <li><i class="fas fa-check-circle"></i> Communication centralisée</li>
          <li><i class="fas fa-check-circle"></i> Affectation automatique</li>
          <li><i class="fas fa-check-circle"></i> Tableaux de bord avancés</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const loading = ref(false)
const error = ref('')
const successMessage = ref('')

const form = reactive({
  email: '',
  password: '',
  role: ''
})

const errors = reactive({
  email: '',
  password: ''
})

// Form validation
const isFormValid = computed(() => {
  return form.email && form.password && form.role && !errors.email && !errors.password
})

const validateField = (field) => {
  switch (field) {
    case 'email':
      errors.email = form.email ? '' : "L'email est requis"
      break
    case 'password':
      errors.password = form.password ? '' : 'Le mot de passe est requis'
      break
  }
}

const validateForm = () => {
  validateField('email')
  validateField('password')
  return !errors.email && !errors.password
}

const handleLogin = async () => {
  if (!validateForm()) {
    error.value = 'Veuillez corriger les erreurs du formulaire'
    return
  }

  loading.value = true
  error.value = ''
  successMessage.value = ''

  try {
    await authStore.login(form)
    successMessage.value = 'Connexion réussie! Redirection...'

    // Small delay to show success message
    setTimeout(() => {
      redirectToDashboard()
    }, 1000)

  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const goToRegister = () => {
  router.push('/register')
}

const redirectToDashboard = () => {
  const user = authStore.user
  if (user) {
    const redirectPath = route.query.redirect
    
    if (redirectPath) {
      router.push(redirectPath)
      return
    }

    switch (user.role) {
      case 'student':
        router.push('/student/dashboard')
        break
      case 'supervisor':
        router.push('/supervisor/dashboard')
        break
      case 'hospital_admin':
        router.push('/hospital-admin/dashboard')
        break
      case 'faculty_admin':
        router.push('/admin/dashboard')
        break
      case 'super_admin':
        router.push('/super-admin/dashboard')
        break
      default:
        router.push('/')
    }
  }
}

onMounted(() => {
  // Check if there's a success message from registration
  if (route.query.registered) {
    successMessage.value = 'Compte créé avec succès! Vous pouvez maintenant vous connecter.'
  }
  
  // Check if user was redirected due to authentication
  if (route.query.redirect) {
    error.value = 'Veuillez vous connecter pour accéder à cette page.'
  }
})
</script>

<style scoped>
.login-container {
  display: flex;
  min-height: 100vh;
  background: #f8f9fa;
}

.login-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: white;
  max-width: 600px;
}

.login-right {
  flex: 1.2;
  background: green ;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: white;
}

.login-form {
  width: 100%;
  max-width: 450px;
}

.login-logo {
  text-align: center;
  margin-bottom: 30px;
}

.login-logo i {
  font-size: 48px;
  color: #667eea;
  margin-bottom: 15px;
}

.login-logo h1 {
  color: #2c3e50;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
}

.login-logo p {
  color: #6c757d;
  font-size: 14px;
}

.demo-banner {
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  color: #856404;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 30px;
  font-size: 14px;
  text-align: center;
}

.demo-banner i {
  margin-right: 8px;
}

.login-form-content {
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #2c3e50;
  font-size: 14px;
}

.form-control {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: white;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.btn-login {
  margin-top: 10px;
}

.demo-account {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 25px;
}

.demo-account h4 {
  color: #2c3e50;
  margin-bottom: 15px;
  font-size: 16px;
}

.demo-account h4 i {
  color: #667eea;
  margin-right: 8px;
}

.demo-account p {
  margin-bottom: 8px;
  font-size: 13px;
  color: #495057;
}

.demo-account strong {
  color: #2c3e50;
}

.register-section {
  margin-top: 25px;
  padding-top: 25px;
  border-top: 1px solid #e9ecef;
}

.register-text {
  text-align: center;
  margin-bottom: 15px;
  color: #6c757d;
  font-size: 14px;
}

.login-features {
  max-width: 500px;
}

.login-features h2 {
  font-size: 32px;
  margin-bottom: 15px;
  font-weight: 700;
}

.login-features > p {
  font-size: 18px;
  margin-bottom: 30px;
  opacity: 0.9;
}

.feature-list {
  list-style: none;
  padding: 0;
}

.feature-list li {
  padding: 12px 0;
  font-size: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.feature-list li:last-child {
  border-bottom: none;
}

.feature-list i {
  color: #4cd964;
  margin-right: 12px;
}

.login-success {
  margin-top: 20px;
  padding: 12px;
  background: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 6px;
  color: #155724;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.login-error {
  margin-top: 20px;
  padding: 12px;
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  border-radius: 6px;
  color: #721c24;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.success-icon, .error-icon {
  font-weight: bold;
  font-size: 16px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }
  
  .login-left {
    max-width: none;
    padding: 20px;
  }
  
  .login-right {
    padding: 40px 20px;
  }
}
</style>