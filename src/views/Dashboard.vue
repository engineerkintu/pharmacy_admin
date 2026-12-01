<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-4xl font-extrabold tracking-tight text-slate-900 mb-2">Dashboard</h1>
      <p class="text-slate-500 text-sm leading-relaxed">
        Overview of pharmacy operations and system health
      </p>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="card-admin p-6 flex flex-col h-full">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5 text-admin-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6-4h12a2 2 0 002-2v-6a2 2 0 00-2-2H8a2 2 0 00-2 2v6a2 2 0 002 2z"/>
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M12 5h.01M12 13h.01"/>
            </svg>
          </div>
          <div>
            <p class="text-sm font-medium uppercase tracking-wider text-slate-400">Total Tenants</p>
            <p class="text-2xl font-bold text-slate-900 mt-0.5">{{ stats.totalTenants }}</p>
          </div>
        </div>
        <div class="mt-auto">
          <button class="w-full px-4 py-2 rounded-lg bg-admin-primary text-white text-sm font-medium hover:bg-admin-primaryHover transition-colors" @click="router.push('/admin/tenants')">View All Tenants</button>
        </div>
      </div>
      <div class="card-admin p-6 flex flex-col h-full">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6-4h12a2 2 0 002-2v-6a2 2 0 00-2-2H8a2 2 0 00-2 2v6a2 2 0 002 2z"/>
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M12 5h.01M12 13h.01"/>
            </svg>
          </div>
          <div>
            <p class="text-sm font-medium uppercase tracking-wider text-slate-400">Total Users</p>
            <p class="text-2xl font-bold text-slate-900 mt-0.5">{{ stats.totalUsers }}</p>
          </div>
        </div>
        <div class="mt-auto">
          <button class="w-full px-4 py-2 rounded-lg bg-slate-100 text-slate-900 text-sm font-medium hover:bg-slate-200 transition-colors" @click="router.push('/admin/users')">View All Users</button>
        </div>
      </div>
      <div class="card-admin p-6 flex flex-col h-full">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5 text-admin-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6-4h12a2 2 0 002-2v-6a2 2 0 00-2-2H8a2 2 0 002 2z"/>
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M12 5h.01M12 13h.01"/>
            </svg>
          </div>
          <div>
            <p class="text-sm font-medium uppercase tracking-wider text-slate-400">Active Users</p>
            <p class="text-2xl font-bold text-slate-900 mt-0.5">{{ stats.activeUsers }}</p>
          </div>
        </div>
        <div class="mt-auto">
          <button class="w-full px-4 py-2 rounded-lg bg-slate-100 text-slate-900 text-sm font-medium hover:bg-slate-200 transition-colors" @click="router.push('/admin/audit')">View Activity</button>
        </div>
      </div>
      <div class="card-admin p-6 flex flex-col h-full bg-slate-50">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6-4h12a2 2 0 002-2v-6a2 2 0 00-2-2H8a2 2 0 00-2 2v6a2 2 0 002 2z"/>
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M12 5h.01M12 13h.01"/>
            </svg>
          </div>
          <div>
            <p class="text-sm font-medium uppercase tracking-wider text-slate-400">Pending Verification</p>
            <p class="text-2xl font-bold text-slate-900 mt-0.5">{{ stats.pendingVerifications }}</p>
          </div>
        </div>
        <div class="mt-auto">
          <button class="w-full px-4 py-2 rounded-lg bg-warning/10 text-warning text-sm font-medium hover:bg-warning/20 transition-colors" @click="router.push('/admin/users')">View Pending</button>
        </div>
      </div>
    </div>
    <div class="card-admin p-6">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold text-slate-900">Recent Activity</h2>
        <button class="px-4 py-2 rounded-lg bg-admin-primary text-white text-sm font-medium hover:bg-admin-primaryHover transition-colors" @click="router.push('/admin/audit')">View All</button>
      </div>
      <div class="space-y-3">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-admin-primary/10">
            <svg class="w-4 h-4 text-admin-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6-4h12a2 2 0 002-2v-6a2 2 0 00-2-2H8a2 2 0 00-2 2v6a2 2 0 002 2z"/>
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M12 5h.01M12 13h.01"/>
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-slate-900">New tenant registration</p>
            <p class="text-xs text-slate-400">Just now</p>
          </div>
        </div>
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-success/10">
            <svg class="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6-4h12a2 2 0 002-2v-6a2 2 0 00-2-2H8a2 2 0 00-2 2v6a2 2 0 002 2z"/>
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M12 5h.01M12 13h.01"/>
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-slate-900">User account created</p>
            <p class="text-xs text-slate-400">2 hours ago</p>
          </div>
        </div>
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-warning/10">
            <svg class="w-4 h-4 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6-4h12a2 2 0 002-2v-6a2 2 0 00-2-2H8a2 2 0 00-2 2v6a2 2 0 002 2z"/>
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M12 5h.01M12 13h.01"/>
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-slate-900">Verification pending</p>
            <p class="text-xs text-slate-400">5 hours ago</p>
          </div>
        </div>
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-slate-200">
            <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6-4h12a2 2 0 002-2v-6a2 2 0 00-2-2H8a2 2 0 00-2 2v6a2 2 0 002 2z"/>
              <path class="stroke-2" stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M12 5h.01M12 13h.01"/>
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-slate-900">System check completed</p>
            <p class="text-xs text-slate-400">Yesterday</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useDashboardStore } from '@/stores/dashboard';

const router = useRouter();
const dashboardStore = useDashboardStore();
const { stats } = storeToRefs(dashboardStore);

onMounted(() => {
  dashboardStore.fetchStats();
});
</script>