import { useAuthStore } from '@/stores/auth';
import { computed } from 'vue';

export function useAuth() {
  const authStore = useAuthStore();

  return {
    user: computed(() => authStore.user),
    token: computed(() => authStore.token),
    isAuthenticated: computed(() => authStore.isAuthenticated),
    isLoading: computed(() => authStore.isLoading),
    error: computed(() => authStore.error),
    login: authStore.login,
    logout: authStore.logout,
    fetchProfile: authStore.fetchProfile,
    clearError: authStore.clearError,
  };
}