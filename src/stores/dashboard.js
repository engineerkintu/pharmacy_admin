import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/services/api';

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref({
    totalTenants: 0,
    totalUsers: 0,
    activeUsers: 0,
    pendingVerifications: 0,
  });
  const isLoading = ref(false);
  const error = ref(null);

  async function fetchStats() {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.get('/dashboard/stats');
      stats.value = response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to fetch stats';
    } finally {
      isLoading.value = false;
    }
  }

  return {
    stats,
    isLoading,
    error,
    fetchStats,
  };
});