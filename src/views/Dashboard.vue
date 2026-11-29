<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
      <p class="text-slate-600">Operations overview and system health</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="card-admin p-6">
        <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Tenants</p>
        <p class="text-3xl font-bold text-slate-900 mt-1">{{ stats.totalTenants }}</p>
      </div>
      <div class="card-admin p-6">
        <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Users</p>
        <p class="text-3xl font-bold text-slate-900 mt-1">{{ stats.totalUsers }}</p>
      </div>
      <div class="card-admin p-6">
        <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider">Active Users</p>
        <p class="text-3xl font-bold text-slate-900 mt-1">{{ stats.activeUsers }}</p>
      </div>
      <div class="card-admin p-6">
        <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending Verification</p>
        <p class="text-3xl font-bold text-slate-900 mt-1">{{ stats.pendingVerifications }}</p>
      </div>
    </div>

    <div class="card-admin p-6">
      <h2 class="text-xl font-bold text-slate-900 mb-4">Recent Activity</h2>
      <div class="text-sm text-slate-500 text-center py-8">
        Activity feed will display here when audit logs are available.
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useDashboardStore } from '@/stores/dashboard';

const dashboardStore = useDashboardStore();
const stats = dashboardStore.stats;

onMounted(() => {
  dashboardStore.fetchStats();
});
</script>