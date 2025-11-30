import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import http from '@/utils/api/http';
import { AUTH_ENDPOINTS } from '@/utils/api/endpoints';

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null);
  const token = ref(localStorage.getItem('token'));
  const refreshToken = ref(localStorage.getItem('refreshToken'));
  const isInitialized = ref(false);

  // Computed properties
  const isLoggedIn = computed(() => !!token.value);
  const isAuthenticated = computed(() => !!token.value);
  const userRole = computed(() => user.value ? user.value.role : null);
  const getUserRole = computed(() => user.value ? user.value.role : null);

  const login = async (credentials) => {
    try {
      const response = await http.post(AUTH_ENDPOINTS.LOGIN, credentials);
      
      const { user: userData, access: authToken, refresh } = response.data;
      
      user.value = userData;
      token.value = authToken;
      refreshToken.value = refresh;
      
      localStorage.setItem('token', authToken);
      localStorage.setItem('refreshToken', refresh);
      
      return response.data;
    } catch (error) {
      let message = 'Erreur de connexion';
      
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        switch (status) {
          case 400:
            message = data.detail || 'Données de connexion invalides';
            break;
          case 401:
            message = 'Email ou mot de passe incorrect';
            break;
          case 403:
            message = 'Compte non activé ou suspendu';
            break;
          case 429:
            message = 'Trop de tentatives de connexion. Veuillez réessayer plus tard.';
            break;
          case 500:
            message = 'Erreur serveur. Veuillez réessayer plus tard.';
            break;
          default:
            message = data.detail || 'Erreur de connexion';
        }
      } else if (error.request) {
        message = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
      }
      
      throw new Error(message);
    }
  };

  const register = async (userData) => {
    try {
      const response = await http.post(AUTH_ENDPOINTS.REGISTER, userData);
      return response.data;
    } catch (error) {
      let message = "Erreur lors de l'inscription";
      
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;
        
        switch (status) {
          case 400:
            // Handle different validation errors
            if (data.email) {
              message = data.email[0];
            } else if (data.password) {
              message = data.password[0];
            } else if (data.detail) {
              message = data.detail;
            } else {
              message = 'Données d\'inscription invalides';
            }
            break;
          case 409:
            message = 'Un compte avec cet email existe déjà';
            break;
          case 429:
            message = 'Trop de tentatives d\'inscription. Veuillez réessayer plus tard.';
            break;
          case 500:
            message = 'Erreur serveur. Veuillez réessayer plus tard.';
            break;
          default:
            message = data.detail || "Erreur lors de l'inscription";
        }
      } else if (error.request) {
        message = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
      }
      
      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      await http.post(AUTH_ENDPOINTS.LOGOUT);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      user.value = null;
      token.value = null;
      refreshToken.value = null;
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    }
  };

  const checkAuth = async () => {
    if (!token.value) {
      return null;
    }

    try {
      // Verify token first
      await http.post(AUTH_ENDPOINTS.VERIFY, { token: token.value });
      
      // Get user data
      const response = await http.get('/users/me/');
      user.value = response.data;
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        await tryRefreshToken();
      } else {
        logout();
        throw error;
      }
    }
  };

  const tryRefreshToken = async () => {
    if (!refreshToken.value) {
      logout();
      return;
    }

    try {
      const response = await http.post(AUTH_ENDPOINTS.REFRESH, {
        refresh: refreshToken.value
      });
      
      const { access: newToken, refresh: newRefreshToken } = response.data;
      token.value = newToken;
      if (newRefreshToken) {
        refreshToken.value = newRefreshToken;
        localStorage.setItem('refreshToken', newRefreshToken);
      }
      localStorage.setItem('token', newToken);
      
      // Retry the original request
      await checkAuth();
    } catch (error) {
      logout();
      throw error;
    }
  };

  const initializeAuth = async () => {
    if (!isInitialized.value) {
      try {
        await checkAuth();
      } catch (error) {
        console.log('Auth initialization failed:', error);
      } finally {
        isInitialized.value = true;
      }
    }
  };

  const forgotPassword = async (email) => {
    try {
      const response = await http.post(AUTH_ENDPOINTS.FORGOT_PASSWORD, { email });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || 'Erreur lors de la demande de réinitialisation';
      throw new Error(message);
    }
  };

  const resetPassword = async (token, newPassword) => {
    try {
      const response = await http.post(AUTH_ENDPOINTS.RESET_PASSWORD, {
        token,
        password: newPassword
      });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || 'Erreur lors de la réinitialisation du mot de passe';
      throw new Error(message);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await http.patch('/users/profile/', profileData);
      user.value = { ...user.value, ...response.data };
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || 'Erreur lors de la mise à jour du profil';
      throw new Error(message);
    }
  };

  return {
    // State
    user,
    token,
    refreshToken,
    isInitialized,
    
    // Computed properties
    isLoggedIn,
    isAuthenticated,
    userRole,
    getUserRole,
    
    // Methods
    login,
    register,
    logout,
    checkAuth,
    initializeAuth,
    forgotPassword,
    resetPassword,
    updateProfile
  };
});