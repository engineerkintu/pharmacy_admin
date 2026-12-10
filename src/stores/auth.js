import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services/api';
import {
  BACKOFFICE_ACCESS_DENIED_MESSAGE,
  isBackOfficeRole,
} from '@/utils/backOffice';

export const useAuthStore = defineStore('auth', () => {
  let parsedUser = null;
  try {
    const storedUser = localStorage.getItem('user');
    parsedUser = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    localStorage.removeItem('user');
  }
  const user = ref(parsedUser);
  const token = ref(localStorage.getItem('access_token') || null);
  const isLoading = ref(false);
  const error = ref(null);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  async function login(credentials) {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.post('/auth/admin/login', credentials, {
        headers: { 'X-Portal-Client': 'pharmacy_admin' },
      });
      const payload = response.data.data;
      const nextUser = payload.user;
      if (!isBackOfficeRole(nextUser?.role)) {
        token.value = null;
        user.value = null;
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        error.value = BACKOFFICE_ACCESS_DENIED_MESSAGE;
        throw new Error(error.value);
      }
      const { accessToken } = payload.tokens;
      token.value = accessToken;
      user.value = nextUser;
      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('user', JSON.stringify(nextUser));
      return payload;
    } catch (err) {
      if (!error.value) {
        const raw = err.response?.data?.error?.message ?? err.response?.data?.message;
        error.value =
          (typeof raw === 'string' ? raw : raw?.message) || err.message || 'Login failed';
      }
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function logout() {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      // Ignore logout errors
    } finally {
      token.value = null;
      user.value = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
    }
  }

  async function fetchProfile() {
    try {
      const response = await api.get('/auth/profile');
      user.value = response.data.data;
      return response.data.data;
    } catch (err) {
      token.value = null;
      user.value = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      throw err;
    }
  }

  function clearError() {
    error.value = null;
  }

  return {
    user,
    token,
    isLoading,
    error,
    isAuthenticated,
    login,
    logout,
    fetchProfile,
    clearError,
  };
});