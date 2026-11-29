import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/services/api';

export const useSubscriptionStore = defineStore('subscription', () => {
  const plans = ref([]);
  const currentSubscription = ref(null);
  const subscriptions = ref([]);
  const invoices = ref([]);
  const payments = ref([]);
  const refundRequests = ref([]);
  const refundPolicy = ref(null);
  const institution = ref(null);
  const dashboard = ref(null);
  const isLoading = ref(false);
  const error = ref(null);

  const isSubscribed = computed(() => currentSubscription.value?.status === 'active');
  const daysRemaining = computed(() => dashboard.value?.daysRemaining || 0);
  const paymentPercentage = computed(() => dashboard.value?.paymentPercentage || 0);
  const seatsAvailable = computed(() => dashboard.value?.seatsAvailable || 0);
  const seatsOccupied = computed(() => dashboard.value?.seatsOccupied || 0);

  async function fetchPlans() {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.get('/subscriptions/plans');
      plans.value = response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to fetch plans';
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchInstitutionDashboard(institutionId) {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.get(`/institutions/${institutionId}/dashboard`);
      dashboard.value = response.data.data;
      institution.value = response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to fetch dashboard';
    } finally {
      isLoading.value = false;
    }
  }

  async function calculateSubscription(planId, userCount) {
    try {
      const response = await api.post('/subscriptions/calculate', {
        planId,
        userCount,
      });
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Calculation failed';
      throw err;
    }
  }

  async function createSubscription(data) {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.post('/subscriptions', data);
      currentSubscription.value = response.data.data.subscription;
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to create subscription';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  async function activateSubscription(subscriptionId) {
    try {
      const response = await api.post(`/subscriptions/${subscriptionId}/activate`);
      currentSubscription.value = response.data.data.subscription;
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Activation failed';
      throw err;
    }
  }

  async function fetchInvoices(institutionId) {
    try {
      const response = await api.get('/billing/invoices', {
        params: { institutionId },
      });
      invoices.value = response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to fetch invoices';
    }
  }

  async function generateInvoice(data) {
    try {
      const response = await api.post('/billing/invoices', data);
      invoices.value.unshift(response.data.data.invoice);
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to generate invoice';
      throw err;
    }
  }

  async function recordPayment(data) {
    try {
      const response = await api.post('/billing/payments', data);
      payments.value.unshift(response.data.data.payment);
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to record payment';
      throw err;
    }
  }

  async function getPartialPaymentInfo(invoiceId) {
    try {
      const response = await api.get(`/billing/payments/partial-info/${invoiceId}`);
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to get payment info';
      throw err;
    }
  }

  async function verifyPayment(paymentId, data) {
    try {
      const response = await api.put(`/billing/payments/${paymentId}/verify`, data);
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Verification failed';
      throw err;
    }
  }

  async function fetchRefundPolicy() {
    try {
      const response = await api.get('/refunds/policy');
      refundPolicy.value = response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to fetch refund policy';
    }
  }

  async function createRefundRequest(data) {
    try {
      const response = await api.post('/refunds', data);
      refundRequests.value.unshift(response.data.data);
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to create refund request';
      throw err;
    }
  }

  async function reviewRefundRequest(refundId, data) {
    try {
      const response = await api.put(`/refunds/${refundId}/review`, data);
      const idx = refundRequests.value.findIndex((r) => r.id === refundId);
      if (idx !== -1) {
        refundRequests.value[idx] = response.data.data;
      }
      return response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Review failed';
      throw err;
    }
  }

  async function fetchRefundRequests(institutionId) {
    try {
      const response = await api.get('/refunds', {
        params: { institutionId },
      });
      refundRequests.value = response.data.data;
    } catch (err) {
      error.value = err.response?.data?.error?.message || 'Failed to fetch refund requests';
    }
  }

  function clearError() {
    error.value = null;
  }

  return {
    plans,
    currentSubscription,
    subscriptions,
    invoices,
    payments,
    refundRequests,
    refundPolicy,
    institution,
    dashboard,
    isLoading,
    error,
    isSubscribed,
    daysRemaining,
    paymentPercentage,
    seatsAvailable,
    seatsOccupied,
    fetchPlans,
    fetchInstitutionDashboard,
    calculateSubscription,
    createSubscription,
    activateSubscription,
    fetchInvoices,
    generateInvoice,
    recordPayment,
    getPartialPaymentInfo,
    verifyPayment,
    fetchRefundPolicy,
    createRefundRequest,
    reviewRefundRequest,
    fetchRefundRequests,
    clearError,
  };
});
