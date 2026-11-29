<template>
  <div class="min-h-screen bg-gray-50">
    <Navbar />
    <div class="container mx-auto px-4 py-6">
      <h1 class="text-3xl font-bold text-slate-900 mb-8">
        Institution Subscription
      </h1>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useStore } from '@/store';
import { useSubscriptionStore } from '@/stores/subscription';
import { useRouter, useRoute } from 'vue-router';
import Navbar from '@/components/navbar/Navbar';
import PlanCard from '@/components/subscription/PlanCard';
import InvoiceItem from '@/components/billing/InvoiceItem';

const router = useRouter();
const route = useRoute();
const store = useStore();
const subscriptionStore = useSubscriptionStore();

// Get user institution
const user = store.state.auth.user;
const institutionId = computed(() => user?.institutionId);

// Initialize data on mount
watch(institutionId, async (val) => {
  if (val) {
    await subscriptionStore.fetchInstitutionDashboard(val);
    await subscriptionStore.fetchRefundPolicy();
    await subscriptionStore.fetchRefundRequests(val);
  }
});

// Fetch plans
await subscriptionStore.fetchPlans();

// Select plan handler
const selectPlan = (plan) => {
  subscriptionStore.createSubscription({ planId: plan.id, userCount: 1 });
};

// Calculate total cost
const calculateTotalCost = computed(() => {
  if (!selectedPlan || userCount < 1) return 0;
  const subtotal = selectedPlan.basePricePerUser * userCount;
  const vat = (subtotal * 18) / 100;
  return subtotal + vat;
});

// User count management
const userCount = ref(1);

const incrementUserCount = () => {
  userCount.value = Math.min(userCount.value + 1, 500);
  if (userCount.value >= 40) {
    subscriptionStore.calculateSubscription(selectedPlan.id, userCount.value);
  }
};

const decrementUserCount = () => {
  userCount.value = Math.max(1, userCount.value - 1);
};

// Check if subscribed
const isSubscribed = computed(() => subscriptionStore.isSubscribed);
const daysRemaining = computed(() => subscriptionStore.daysRemaining);
const paymentPercentage = computed(() => subscriptionStore.paymentPercentage);
const seatsAvailable = computed(() => subscriptionStore.seatsAvailable);
const seatsOccupied = computed(() => subscriptionStore.seatsOccupied);

// Create subscription
const createSubscription = async () => {
  if (userCount.value < 40) {
    alert('Minimum 40 users required to access the system');
    return;
  }

  try {
    const result = await subscriptionStore.createSubscription({
      institutionId: institutionId.value,
      planId: selectedPlan?.id,
      userCount: userCount.value,
    });
    alert('Subscription created successfully!');
    router.push('/subscription');
  } catch (err) {
    console.error('Subscription error:', err);
    alert('Failed to create subscription. Please try again.');
  }
};

// Generate new invoice
const generateNewInvoice = async () => {
  if (!selectedPlan || userCount.value < 40) {
    alert('Please select a plan and have at least 40 users first');
    return;
  }

  try {
    await subscriptionStore.generateInvoice({
      institutionId: institutionId.value,
      planId: selectedPlan.id,
      userCount: userCount.value,
    });
    alert('Invoice generated successfully!');
  } catch (err) {
    console.error('Invoice error:', err);
    alert('Failed to generate invoice. Please try again.');
  }
};

// Record payment
const recordPayment = async () => {
  if (!selectedPlan || userCount.value < 40) {
    alert('Please select a plan and have at least 40 users first');
    return;
  }

  try {
    await subscriptionStore.recordPayment({
      institutionId: institutionId.value,
      planId: selectedPlan.id,
      userCount: userCount.value,
      amount: calculateTotalCost.value,
    });
    alert('Payment recorded successfully!');
  } catch (err) {
    console.error('Payment error:', err);
    alert('Failed to record payment. Please try again.');
  }
};
</script>

<style scoped>
.card-medical {
  @apply bg-white rounded-xl shadow-medical p-6 border border-slate-200;
}

.btn-primary {
  @apply bg-brand-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-brand-700 transition-colors;
}

.btn-secondary {
  @apply bg-slate-100 text-slate-900 px-6 py-3 rounded-xl font-medium hover:bg-slate-200 transition-colors;
}

input, select, textarea {
  @apply w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100 transition-colors;
}
</style>