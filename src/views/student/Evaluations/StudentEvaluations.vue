 
<template>
  <StudentLayout>
    <div class="student-evaluations">
      <!-- Header -->
      <div class="page-header">
        <h1 class="page-title">Mes Évaluations</h1>
        <p class="page-subtitle">
          Consultez vos évaluations de stage et vos retours pédagogiques
        </p>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <BaseCard class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <FontAwesomeIcon icon="fa-solid fa-file-lines" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ evaluationsStore.evaluationsCount }}</span>
              <span class="stat-label">Évaluations totales</span>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <FontAwesomeIcon icon="fa-solid fa-clock" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ evaluationsStore.pendingEvaluationsCount }}</span>
              <span class="stat-label">En attente</span>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="stat-card">
          <div class="stat-content">
            <div class="stat-icon completed">
              <FontAwesomeIcon icon="fa-solid fa-check" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ evaluationsStore.completedEvaluationsCount }}</span>
              <span class="stat-label">Terminées</span>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="stat-card">
          <div class="stat-content">
            <div class="stat-icon average">
              <FontAwesomeIcon icon="fa-solid fa-chart-line" />
            </div>
            <div class="stat-info">
              <span class="stat-value">{{ evaluationsStore.averageScore }}/20</span>
              <span class="stat-label">Moyenne générale</span>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Evaluations List -->
      <BaseCard class="evaluations-section">
        <template #header>
          <h2>Liste des Évaluations</h2>
          <BaseButton 
            @click="refreshEvaluations" 
            variant="outline" 
            size="small"
            :loading="evaluationsStore.loading"
          >
            <FontAwesomeIcon icon="fa-solid fa-refresh" />
            Actualiser
          </BaseButton>
        </template>

        <!-- Loading State -->
        <div v-if="evaluationsStore.loading" class="loading-state">
          <LoadingSpinner />
          <p>Chargement des évaluations...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="evaluationsStore.error" class="error-state">
          <div class="error-content">
            <FontAwesomeIcon icon="fa-solid fa-triangle-exclamation" class="error-icon" />
            <h3>Erreur de chargement</h3>
            <p>{{ evaluationsStore.error }}</p>
            <BaseButton @click="refreshEvaluations" variant="primary">
              Réessayer
            </BaseButton>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="evaluationsStore.evaluations.length === 0" class="empty-state">
          <div class="empty-content">
            <FontAwesomeIcon icon="fa-solid fa-file-lines" class="empty-icon" />
            <h3>Aucune évaluation</h3>
            <p>Vous n'avez pas encore d'évaluations de stage.</p>
          </div>
        </div>

        <!-- Evaluations Table -->
        <div v-else class="evaluations-table">
          <div class="table-responsive">
            <table class="evaluations-table">
              <thead>
                <tr>
                  <th>Stage</th>
                  <th>Évaluateur</th>
                  <th>Date d'évaluation</th>
                  <th>Statut</th>
                  <th>Note</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="evaluation in evaluationsStore.evaluations" :key="evaluation.id">
                  <td>
                    <div class="internship-info">
                      <strong>{{ evaluation.internship?.establishment?.name || 'Stage' }}</strong>
                      <span>{{ evaluation.internship?.service?.name }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="evaluator-info">
                      <strong>Dr. {{ evaluation.doctor?.name }} {{ evaluation.doctor?.prenom }}</strong>
                      <span>{{ evaluation.doctor?.specialty }}</span>
                    </div>
                  </td>
                  <td>
                    {{ formatDate(evaluation.evaluation_date) }}
                  </td>
                  <td>
                    <StatusBadge :status="evaluation.status" />
                  </td>
                  <td>
                    <div v-if="evaluation.score" class="score">
                      <span class="score-value">{{ evaluation.score }}/20</span>
                      <div class="score-bar">
                        <div 
                          class="score-fill" 
                          :style="{ width: (evaluation.score / 20 * 100) + '%' }"
                          :class="getScoreClass(evaluation.score)"
                        ></div>
                      </div>
                    </div>
                    <span v-else class="no-score">-</span>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <BaseButton 
                        @click="viewEvaluation(evaluation)"
                        variant="outline"
                        size="small"
                      >
                        <FontAwesomeIcon icon="fa-solid fa-eye" />
                        Voir
                      </BaseButton>
                      <BaseButton 
                        v-if="evaluation.status === 'pending'"
                        @click="submitSelfEvaluation(evaluation)"
                        variant="primary"
                        size="small"
                      >
                        <FontAwesomeIcon icon="fa-solid fa-pen" />
                        Évaluer
                      </BaseButton>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </BaseCard>

      <!-- Evaluation Modal -->
      <BaseModal 
        v-if="selectedEvaluation"
        :show="showEvaluationModal"
        @close="closeEvaluationModal"
        title="Détails de l'Évaluation"
        size="large"
      >
        <div class="evaluation-details">
          <div class="evaluation-header">
            <div class="evaluation-info">
              <h3>{{ selectedEvaluation.internship?.establishment?.name }}</h3>
              <p>{{ selectedEvaluation.internship?.service?.name }}</p>
              <div class="evaluation-meta">
                <span><strong>Évaluateur:</strong> Dr. {{ selectedEvaluation.doctor?.name }} {{ selectedEvaluation.doctor?.prenom }}</span>
                <span><strong>Date:</strong> {{ formatDate(selectedEvaluation.evaluation_date) }}</span>
                <span><strong>Statut:</strong> <StatusBadge :status="selectedEvaluation.status" /></span>
              </div>
            </div>
            <div v-if="selectedEvaluation.score" class="evaluation-score">
              <div class="final-score">
                <span class="score-number">{{ selectedEvaluation.score }}/20</span>
                <span class="score-label">Note finale</span>
              </div>
            </div>
          </div>

          <div class="evaluation-content">
            <div class="evaluation-section">
              <h4>Commentaires de l'évaluateur</h4>
              <div class="comments">
                <p v-if="selectedEvaluation.comments">{{ selectedEvaluation.comments }}</p>
                <p v-else class="no-comments">Aucun commentaire disponible.</p>
              </div>
            </div>

            <div v-if="selectedEvaluation.details" class="evaluation-section">
              <h4>Détails de l'évaluation</h4>
              <div class="evaluation-details-grid">
                <div 
                  v-for="(detail, index) in selectedEvaluation.details" 
                  :key="index"
                  class="detail-item"
                >
                  <span class="detail-label">{{ detail.criteria }}</span>
                  <span class="detail-value">{{ detail.score }}/5</span>
                  <div class="detail-bar">
                    <div 
                      class="detail-fill" 
                      :style="{ width: (detail.score / 5 * 100) + '%' }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <template #footer>
          <BaseButton @click="closeEvaluationModal" variant="outline">
            Fermer
          </BaseButton>
          <BaseButton 
            v-if="selectedEvaluation.status === 'pending'"
            @click="submitSelfEvaluation(selectedEvaluation)"
            variant="primary"
          >
            Compléter l'auto-évaluation
          </BaseButton>
        </template>
      </BaseModal>
    </div>
  </StudentLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { useEvaluationsStore } from '@/stores/evaluations'
import { formatDate } from '@/utils/helpers/dateFormatter'
import StudentLayout from '@/layouts/StudentLayout.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'

const evaluationsStore = useEvaluationsStore()

const selectedEvaluation = ref(null)
const showEvaluationModal = ref(false)

// Methods
const refreshEvaluations = async () => {
  await evaluationsStore.fetchEvaluations()
}

const viewEvaluation = (evaluation) => {
  selectedEvaluation.value = evaluation
  showEvaluationModal.value = true
}

const closeEvaluationModal = () => {
  showEvaluationModal.value = false
  selectedEvaluation.value = null
}

const submitSelfEvaluation = (evaluation) => {
  // Navigate to self-evaluation form
  console.log('Navigate to self-evaluation for:', evaluation.id)
  // In a real app, this would navigate to a self-evaluation form
}

const getScoreClass = (score) => {
  if (score >= 16) return 'excellent'
  if (score >= 14) return 'good'
  if (score >= 12) return 'average'
  return 'poor'
}

// Lifecycle
onMounted(() => {
  refreshEvaluations()
})
</script>

<style scoped lang="scss">
@import '@/assets/styles/variables';

.student-evaluations {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
}

.page-header {
  margin-bottom: 2rem;
  
  .page-title {
    color: $primary-color;
    margin-bottom: 0.5rem;
    font-size: 2rem;
  }
  
  .page-subtitle {
    color: $text-muted;
    font-size: 1.125rem;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  .stat-content {
    display: flex;
    align-items: center;
    gap: 1rem;
    
    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      
      &.total {
        background: lighten($primary-color, 45%);
        color: $primary-color;
      }
      
      &.pending {
        background: lighten($warning-color, 45%);
        color: $warning-color;
      }
      
      &.completed {
        background: lighten($success-color, 45%);
        color: $success-color;
      }
      
      &.average {
        background: lighten($info-color, 45%);
        color: $info-color;
      }
    }
    
    .stat-info {
      .stat-value {
        display: block;
        font-size: 2rem;
        font-weight: 700;
        color: $text-color;
        line-height: 1;
      }
      
      .stat-label {
        font-size: 0.875rem;
        color: $text-muted;
      }
    }
  }
}

.evaluations-section {
  .table-responsive {
    overflow-x: auto;
  }
  
  .evaluations-table {
    width: 100%;
    border-collapse: collapse;
    
    th, td {
      padding: 1rem;
      text-align: left;
      border-bottom: 1px solid $border-light;
    }
    
    th {
      background: $background-light;
      font-weight: 600;
      color: $text-color;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    td {
      vertical-align: middle;
    }
    
    .internship-info, .evaluator-info {
      display: flex;
      flex-direction: column;
      
      strong {
        color: $text-color;
        margin-bottom: 0.25rem;
      }
      
      span {
        color: $text-muted;
        font-size: 0.875rem;
      }
    }
    
    .score {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      
      .score-value {
        font-weight: 600;
        color: $text-color;
        min-width: 50px;
      }
      
      .score-bar {
        flex: 1;
        height: 6px;
        background: $border-light;
        border-radius: 3px;
        overflow: hidden;
        
        .score-fill {
          height: 100%;
          transition: width 0.3s ease;
          
          &.excellent { background: $success-color; }
          &.good { background: $info-color; }
          &.average { background: $warning-color; }
          &.poor { background: $error-color; }
        }
      }
    }
    
    .no-score {
      color: $text-muted;
      font-style: italic;
    }
    
    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }
  }
}

.evaluation-details {
  .evaluation-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid $border-light;
    
    .evaluation-info {
      h3 {
        color: $primary-color;
        margin: 0 0 0.5rem 0;
      }
      
      .evaluation-meta {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        
        span {
          color: $text-muted;
          font-size: 0.875rem;
        }
      }
    }
    
    .evaluation-score {
      .final-score {
        text-align: center;
        padding: 1rem;
        background: $background-light;
        border-radius: 8px;
        
        .score-number {
          display: block;
          font-size: 2rem;
          font-weight: 700;
          color: $primary-color;
        }
        
        .score-label {
          font-size: 0.875rem;
          color: $text-muted;
        }
      }
    }
  }
  
  .evaluation-content {
    .evaluation-section {
      margin-bottom: 2rem;
      
      h4 {
        color: $primary-color;
        margin-bottom: 1rem;
      }
      
      .comments {
        p {
          line-height: 1.6;
          color: $text-color;
          
          &.no-comments {
            color: $text-muted;
            font-style: italic;
          }
        }
      }
      
      .evaluation-details-grid {
        display: grid;
        gap: 1rem;
        
        .detail-item {
          display: grid;
          grid-template-columns: 1fr auto auto;
          gap: 1rem;
          align-items: center;
          padding: 0.75rem;
          background: $background-light;
          border-radius: 6px;
          
          .detail-label {
            font-weight: 500;
            color: $text-color;
          }
          
          .detail-value {
            font-weight: 600;
            color: $primary-color;
            min-width: 50px;
          }
          
          .detail-bar {
            width: 100px;
            height: 6px;
            background: $border-light;
            border-radius: 3px;
            overflow: hidden;
            
            .detail-fill {
              height: 100%;
              background: $primary-color;
            }
          }
        }
      }
    }
  }
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 3rem 2rem;
  
  p {
    color: $text-muted;
    margin-top: 1rem;
  }
}

.error-content,
.empty-content {
  .error-icon,
  .empty-icon {
    font-size: 3rem;
    color: $text-muted;
    margin-bottom: 1rem;
  }
  
  h3 {
    color: $text-color;
    margin-bottom: 0.5rem;
  }
}

.error-content {
  .error-icon {
    color: $error-color;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .evaluations-table {
    font-size: 0.875rem;
    
    th, td {
      padding: 0.5rem;
    }
    
    .action-buttons {
      flex-direction: column;
    }
  }
  
  .evaluation-header {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>