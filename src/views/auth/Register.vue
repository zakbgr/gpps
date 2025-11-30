<template>
  <div class="register-container">
    <div class="register-card">
      <h2 class="register-title">Créer un compte</h2>
      
      <form @submit.prevent="handleRegister" class="register-form">
        <!-- Start with simple inputs first -->
        <div class="input-group">
          <label>Email</label>
          <input 
            v-model="form.email"
            type="email" 
            placeholder="Entrez votre email"
          >
          <div v-if="errors.email" class="error">{{ errors.email }}</div>
        </div>
        
        <div class="input-group">
          <label>Mot de passe</label>
          <input 
            v-model="form.password"
            type="password" 
            placeholder="Créez un mot de passe"
          >
          <div v-if="errors.password" class="error">{{ errors.password }}</div>
        </div>
        
        <div class="input-group">
          <label>Confirmer le mot de passe</label>
          <input 
            v-model="form.confirmPassword"
            type="password" 
            placeholder="Confirmez votre mot de passe"
          >
          <div v-if="errors.confirmPassword" class="error">{{ errors.confirmPassword }}</div>
        </div>
        
        <button 
          type="submit" 
          :disabled="!isFormValid"
          class="submit-btn"
        >
          Créer un compte
        </button>
      </form>
      
      <div class="register-links">
        <p class="login-text">Déjà un compte ?</p>
        <button @click="goToLogin" class="login-btn">
          Se connecter
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const error = ref('')
const successMessage = ref('')

const form = reactive({
  email: '',
  password: '',
  confirmPassword: ''
})

const errors = reactive({
  email: '',
  password: '',
  confirmPassword: ''
})

const isFormValid = computed(() => {
  return form.email && form.password && form.confirmPassword && 
         !errors.email && !errors.password && !errors.confirmPassword
})

const validateField = (field) => {
  switch (field) {
    case 'email':
      errors.email = form.email ? '' : "L'email est requis"
      if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        errors.email = "Format d'email invalide"
      }
      break
    case 'password':
      errors.password = form.password ? '' : 'Le mot de passe est requis'
      if (form.password && form.password.length < 6) {
        errors.password = 'Le mot de passe doit contenir au moins 6 caractères'
      }
      break
    case 'confirmPassword':
      errors.confirmPassword = form.confirmPassword ? '' : 'La confirmation du mot de passe est requise'
      if (form.confirmPassword && form.password !== form.confirmPassword) {
        errors.confirmPassword = 'Les mots de passe ne correspondent pas'
      }
      break
  }
}

const validateForm = () => {
  validateField('email')
  validateField('password')
  validateField('confirmPassword')
  return !errors.email && !errors.password && !errors.confirmPassword
}

const handleRegister = async () => {
  if (!validateForm()) {
    error.value = 'Veuillez corriger les erreurs du formulaire'
    return
  }

  loading.value = true
  error.value = ''
  successMessage.value = ''

  try {
    console.log('Registration data:', form)
    successMessage.value = 'Compte créé avec succès! Redirection...'

    setTimeout(() => {
      router.push({ 
        name: 'login',
        query: { registered: 'true' }
      })
    }, 2000)

  } catch (err) {
    error.value = err.message || 'Une erreur est survenue lors de la création du compte'
  } finally {
    loading.value = false
  }
}

const goToLogin = () => {
  router.push({ name: 'login' })
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.register-card {
  width: 100%;
  max-width: 450px;
  padding: 40px 30px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
}

.register-title {
  text-align: center;
  margin-bottom: 30px;
  color: #2c3e50;
  font-size: 28px;
  font-weight: 600;
}

.register-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.input-group label {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 5px;
}

.input-group input {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.input-group input:focus {
  outline: none;
  border-color: #3498db;
}

.error {
  color: #e74c3c;
  font-size: 12px;
  margin-top: 4px;
}

.submit-btn {
  padding: 12px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: #2980b9;
}

.submit-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.register-links {
  margin-top: 25px;
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #e9ecef;
}

.login-text {
  margin-bottom: 15px;
  color: #6c757d;
  font-size: 14px;
}

.login-btn {
  padding: 10px;
  background: transparent;
  color: #3498db;
  border: 1px solid #3498db;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  width: 100%;
  transition: all 0.2s;
}

.login-btn:hover {
  background: #3498db;
  color: white;
}
</style>