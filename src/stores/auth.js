import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services/api';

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
      const response = await api.post('/auth/login', credentials);
      const { accessToken } = response.data.data.tokens;
      token.value = accessToken;
      user.value = response.data.data.user;
      localStorage.setItem('access_token', accessToken);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Login failed';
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