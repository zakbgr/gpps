<template>
  <footer class="app-footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-info">
          <div class="footer-logo">
            <FontAwesomeIcon icon="fa-solid fa-stethoscope" />
            <span>Plateforme de Gestion des Stages Médicaux</span>
          </div>
          <p class="footer-description">
            Système de gestion centralisée des stages médicaux pour la Wilaya de Boumerdès
          </p>
        </div>
        
        <div class="footer-links">
          <div class="footer-section">
            <h4>Navigation</h4>
            <ul>
              <li><router-link to="/dashboard">Tableau de bord</router-link></li>
              <li><router-link to="/profile">Mon profil</router-link></li>
              <li><router-link to="/notifications">Notifications</router-link></li>
            </ul>
          </div>
          
          <div class="footer-section">
            <h4>Support</h4>
            <ul>
              <li><a href="#" @click.prevent="handleHelp">Aide & Support</a></li>
              <li><a href="#" @click.prevent="handleContact">Contact</a></li>
              <li><a href="#" @click.prevent="handleDocumentation">Documentation</a></li>
            </ul>
          </div>
          
          <div class="footer-section">
            <h4>Légal</h4>
            <ul>
              <li><a href="#" @click.prevent="handlePrivacy">Confidentialité</a></li>
              <li><a href="#" @click.prevent="handleTerms">Conditions d'utilisation</a></li>
            </ul>
          </div>
        </div>
      </div>
      
      <div class="footer-bottom">
        <div class="footer-copyright">
          &copy; {{ currentYear }} Faculté de Médecine - Université de Boumerdès. Tous droits réservés.
        </div>
        
        <div class="footer-version">
          Version {{ appVersion }}
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useNotifications } from '@/composables/useNotifications'

const { showInfo } = useNotifications()

const currentYear = computed(() => new Date().getFullYear())
const appVersion = computed(() => import.meta.env.VITE_APP_VERSION || '1.0.0')

const handleHelp = () => {
  showInfo('Page d\'aide et support - En cours de développement')
}

const handleContact = () => {
  showInfo('Page de contact - En cours de développement')
}

const handleDocumentation = () => {
  showInfo('Documentation utilisateur - En cours de développement')
}

const handlePrivacy = () => {
  showInfo('Politique de confidentialité - En cours de développement')
}

const handleTerms = () => {
  showInfo('Conditions d\'utilisation - En cours de développement')
}
</script>

<style lang="scss" scoped>

@use '@/assets/styles/variables' as *;
@use '@/assets/styles/mixins' as *;

.app-header {
  background: $white;
  // بدلاً من lighten($error-color, 45%) استخدم:
  background: $error-color-lightened;
}
.app-footer {
  background: var(--white);
  border-top: 1px solid var(--border);
  padding: var(--spacing-xl) 0 var(--spacing-lg);
  margin-top: auto;
}

.footer-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: var(--spacing-xl);
  margin-bottom: var(--spacing-xl);
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: var(--spacing-lg);
  }
}

.footer-info {
  .footer-logo {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--medical);
    margin-bottom: var(--spacing-sm);
  }
  
  .footer-description {
    color: var(--text-light);
    line-height: 1.6;
    margin: 0;
  }
}

.footer-links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--spacing-xl);
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: var(--spacing-lg);
  }
}

.footer-section {
  h4 {
    color: var(--medical);
    margin-bottom: var(--spacing-md);
    font-size: var(--font-size-base);
  }
  
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    
    li {
      margin-bottom: var(--spacing-sm);
      
      a {
        color: var(--text-light);
        text-decoration: none;
        transition: color var(--transition-base);
        
        &:hover {
          color: var(--medical);
          text-decoration: underline;
        }
      }
    }
  }
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border);
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: var(--spacing-md);
    text-align: center;
  }
}

.footer-copyright {
  color: var(--text-light);
  font-size: var(--font-size-sm);
}

.footer-version {
  color: var(--text-muted);
  font-size: var(--font-size-xs);
  background: var(--gray-100);
  padding: 4px 8px;
  border-radius: var(--border-radius);
}
</style>