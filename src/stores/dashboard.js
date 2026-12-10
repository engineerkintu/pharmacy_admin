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
  const queues = ref({
    institutions: 0,
    personalSubscribers: 0,
    activePersonalSubscribers: 0,
    pendingPersonalPayments: 0,
    partialPayments: 0,
    fullPayments: 0,
    outstandingBalance: 0,
    clinicalRules: 0,
    licensedMedia: 0,
    mediaRuleApprovals: 0,
  });
  const recentActivity = ref([]);
  const isLoading = ref(false);
  const error = ref(null);

  function listFrom(response) {
    const payload = response?.data?.data ?? response?.data;
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.items)) return payload.items;
    return [];
  }

  async function fetchStats() {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.get('/dashboard/stats');
      stats.value = response.data.data;

      const [institutions, personal, governance, audit] = await Promise.allSettled([
        api.get('/institutions', { params: { page: 1, limit: 100 } }),
        api.get('/personal-subscriptions/admin'),
        api.get('/governance/catalog'),
        api.get('/audit/logs', { params: { page: 1, limit: 6 } }),
      ]);

      if (institutions.status === 'fulfilled') {
        const payload = institutions.value.data?.data ?? institutions.value.data;
        const list = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : [];
        queues.value.institutions = Number(payload?.meta?.total ?? list.length ?? 0);
        queues.value.partialPayments = list.filter(
          (item) => Number(item.balanceOutstanding ?? item.balance_outstanding ?? 0) > 0,
        ).length;
        queues.value.fullPayments = list.filter(
          (item) => Number(item.balanceOutstanding ?? item.balance_outstanding ?? 0) <= 0,
        ).length;
        queues.value.outstandingBalance = list.reduce(
          (sum, item) => sum + Number(item.balanceOutstanding ?? item.balance_outstanding ?? 0),
          0,
        );
      }

      if (personal.status === 'fulfilled') {
        const list = listFrom(personal.value);
        queues.value.personalSubscribers = list.length;
        queues.value.activePersonalSubscribers = list.filter(
          (item) => String(item.status || '').toUpperCase() === 'ACTIVE',
        ).length;
        queues.value.pendingPersonalPayments = list.filter(
          (item) => String(item.status || '').toUpperCase() === 'PENDING_PAYMENT',
        ).length;
      }

      if (governance.status === 'fulfilled') {
        const payload = governance.value.data?.data ?? governance.value.data ?? {};
        queues.value.clinicalRules = Array.isArray(payload.clinicalRules) ? payload.clinicalRules.length : 0;
        queues.value.licensedMedia = Array.isArray(payload.licensedMedia) ? payload.licensedMedia.length : 0;
        queues.value.mediaRuleApprovals = queues.value.clinicalRules + queues.value.licensedMedia;
      }

      if (audit.status === 'fulfilled') {
        recentActivity.value = (audit.value.data?.data?.data ?? []).slice(0, 6);
      }
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to fetch stats';
    } finally {
      isLoading.value = false;
    }
  }

  return {
    stats,
    queues,
    recentActivity,
    isLoading,
    error,
    fetchStats,
  };
});
