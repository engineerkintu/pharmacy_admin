<template>
  <div class="mx-auto max-w-7xl space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.22em] text-teal-700">Executive operations</p>
        <h1 class="mt-1 text-3xl font-bold tracking-tight text-slate-900">Operations overview</h1>
        <p class="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
          Platform governance, finance verification, tenant provisioning and NDA regulatory queues in one console.
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wide text-slate-500">
        <span class="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-800">Uganda DPA 2021</span>
        <span class="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-amber-800">NDA registry governance</span>
        <span class="rounded-full border border-slate-200 bg-white px-2.5 py-1">Rule version v2026.1</span>
      </div>
    </header>

    <p v-if="error" role="alert" class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
      {{ error }}
    </p>

    <!-- KPI summary -->
    <section aria-label="Key performance indicators" class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <button
        v-for="kpi in kpis"
        :key="kpi.label"
        type="button"
        class="admin-kpi-card group"
        @click="router.push(kpi.to)"
      >
        <span class="flex items-start justify-between gap-2">
          <span>
            <span class="block text-[9px] font-black uppercase tracking-[0.14em] text-slate-400">{{ kpi.label }}</span>
            <span v-if="isLoading" class="admin-skeleton mt-2 block h-8 w-16" />
            <span v-else class="admin-kpi-value mt-1 block">{{ kpi.value }}</span>
          </span>
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl" :class="kpi.accent" aria-hidden="true">
            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path :d="kpi.icon" />
            </svg>
          </span>
        </span>
        <span class="mt-2 flex items-center justify-between text-[10px] font-semibold text-slate-500">
          <span>{{ kpi.detail }}</span>
          <span class="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-700" aria-hidden="true">→</span>
        </span>
      </button>
    </section>

    <!-- Priority queues -->
    <section aria-label="Priority queues" class="grid gap-4 xl:grid-cols-2">
      <article class="admin-queue-card">
        <header class="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <p class="text-[9px] font-black uppercase tracking-[0.16em] text-amber-700">Finance verification</p>
            <h2 class="mt-1 text-base font-bold text-slate-900">Payments awaiting verification</h2>
            <p class="mt-0.5 text-xs text-slate-500">Bank slips and mobile money confirmations · UGX + 18% VAT</p>
          </div>
          <span class="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[9px] font-black text-amber-800">ACTION REQUIRED</span>
        </header>
        <div class="space-y-4 px-5 py-4">
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2">
              <p class="admin-kpi-value !text-xl">{{ stats.pendingVerifications }}</p>
              <p class="mt-1 text-[9px] font-bold uppercase tracking-wide text-slate-400">Pending</p>
            </div>
            <div class="rounded-xl border border-amber-200 bg-amber-50 px-2 py-2">
              <p class="admin-kpi-value !text-xl !text-amber-800">{{ queues.partialPayments }}</p>
              <p class="mt-1 text-[9px] font-bold uppercase tracking-wide text-amber-700">Partial ≥40%</p>
            </div>
            <div class="rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-2">
              <p class="admin-kpi-value !text-xl !text-emerald-800">{{ queues.fullPayments }}</p>
              <p class="mt-1 text-[9px] font-bold uppercase tracking-wide text-emerald-700">Full paid</p>
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between text-[10px] font-bold text-slate-500">
              <span>Partial vs full settlement</span>
              <span class="tabular-nums">{{ partialPercent }}% partial</span>
            </div>
            <div class="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
              <div class="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500" :style="{ width: `${partialPercent}%` }" />
            </div>
            <p class="mt-1 text-[10px] text-slate-500">
              Outstanding institutional balance
              <strong class="tabular-nums text-slate-800">{{ formatUgx(queues.outstandingBalance) }}</strong>
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn-admin-primary !py-2 !text-xs" @click="router.push('/admin/institutions')">
              Open finance queue
            </button>
            <button type="button" class="btn-admin-secondary !py-2 !text-xs" @click="router.push('/admin/personal-subscriptions')">
              Personal billing · {{ queues.pendingPersonalPayments }} pending
            </button>
          </div>
        </div>
      </article>

      <article class="admin-queue-card">
        <header class="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <p class="text-[9px] font-black uppercase tracking-[0.16em] text-indigo-700">Pharmacist governance</p>
            <h2 class="mt-1 text-base font-bold text-slate-900">NDA media &amp; clinical rule approvals</h2>
            <p class="mt-0.5 text-xs text-slate-500">5-angle box crops, counseling videos and clinical rule sign-off</p>
          </div>
          <span class="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[9px] font-black text-indigo-800">NDA ALIGNED</span>
        </header>
        <div class="space-y-4 px-5 py-4">
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2">
              <p class="admin-kpi-value !text-xl">{{ queues.mediaRuleApprovals }}</p>
              <p class="mt-1 text-[9px] font-bold uppercase tracking-wide text-slate-400">Queue total</p>
            </div>
            <div class="rounded-xl border border-indigo-200 bg-indigo-50 px-2 py-2">
              <p class="admin-kpi-value !text-xl !text-indigo-800">{{ queues.licensedMedia }}</p>
              <p class="mt-1 text-[9px] font-bold uppercase tracking-wide text-indigo-700">Media items</p>
            </div>
            <div class="rounded-xl border border-teal-200 bg-teal-50 px-2 py-2">
              <p class="admin-kpi-value !text-xl !text-teal-800">{{ queues.clinicalRules }}</p>
              <p class="mt-1 text-[9px] font-bold uppercase tracking-wide text-teal-700">Clinical rules</p>
            </div>
          </div>

          <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[10px] leading-4 text-slate-600">
            Five-angle box media, pill close-ups and counseling videos must be licensed before a catalog item is
            released. NDA reviewers have read-only clearance; Pharmacist Admins approve clinical rules.
          </div>

          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn-admin-primary !py-2 !text-xs" @click="router.push('/admin/governance')">
              Open governance queue
            </button>
            <button type="button" class="btn-admin-secondary !py-2 !text-xs" @click="router.push('/drug-catalog')">
              NDA drug registry
            </button>
          </div>
        </div>
      </article>
    </section>

    <!-- Recent activity -->
    <section class="admin-queue-card">
      <header class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 class="text-base font-bold text-slate-900">Recent platform activity</h2>
          <p class="mt-0.5 text-xs text-slate-500">Latest entries from the immutable audit trail.</p>
        </div>
        <button type="button" class="btn-admin-secondary !py-2 !text-xs" @click="router.push('/admin/audit')">View audit trail</button>
      </header>
      <div class="px-5 py-3">
        <div v-if="isLoading" class="space-y-2">
          <div v-for="row in 4" :key="row" class="admin-skeleton h-10 w-full" />
        </div>
        <ul v-else-if="recentActivity.length" class="divide-y divide-slate-100">
          <li v-for="entry in recentActivity" :key="entry.id" class="flex flex-wrap items-center gap-2 py-2.5 text-xs">
            <span class="rounded-md bg-slate-900 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-white">{{ entry.action }}</span>
            <span class="font-semibold text-slate-700">{{ entry.entityType || 'System' }}</span>
            <span class="min-w-0 flex-1 truncate font-mono text-[10px] text-slate-400">{{ entry.entityId || entry.ipAddress || '—' }}</span>
            <span class="tabular-nums text-[10px] text-slate-400">{{ formatTimestamp(entry.createdAt) }}</span>
          </li>
        </ul>
        <div v-else class="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
          <p class="text-sm font-semibold text-slate-700">No audit activity available</p>
          <p class="mt-1 text-xs text-slate-500">Your role may not have access to platform audit logs.</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useDashboardStore } from '@/stores/dashboard';

const router = useRouter();
const dashboardStore = useDashboardStore();
const { stats, queues, recentActivity, isLoading, error } = storeToRefs(dashboardStore);

onMounted(() => {
  dashboardStore.fetchStats();
});

const kpis = computed(() => [
  {
    label: 'Verified Institutions & Subdomains',
    value: queues.value.institutions,
    detail: 'Tenant workspaces on *.pharmexcel.global',
    to: '/admin/institutions',
    accent: 'bg-indigo-50 text-indigo-700',
    icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4',
  },
  {
    label: 'Active Personal Subscribers',
    value: queues.value.activePersonalSubscribers,
    detail: `${queues.value.personalSubscribers} total personal workspaces`,
    to: '/admin/personal-subscriptions',
    accent: 'bg-teal-50 text-teal-700',
    icon: 'M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m6-10a4 4 0 100-8 4 4 0 000 8zm7-3h5m-2.5-2.5v5',
  },
  {
    label: 'Pending UGX Payment Verifications',
    value: stats.value.pendingVerifications,
    detail: 'Finance review · UGX + 18% VAT',
    to: '/admin/institutions',
    accent: 'bg-amber-50 text-amber-700',
    icon: 'M4 7h16M4 12h16M4 17h16M7 4v3m10-3v3m-10 5v3m10-3v3m-10 2v3m10-3v3',
  },
  {
    label: 'Pending Media / Rule Approvals',
    value: queues.value.mediaRuleApprovals,
    detail: 'Pharmacist governance sign-off queue',
    to: '/admin/governance',
    accent: 'bg-violet-50 text-violet-700',
    icon: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zm-4-11l2.5 2.5L16 8',
  },
]);

const partialPercent = computed(() => {
  const total = queues.value.partialPayments + queues.value.fullPayments;
  if (!total) return 0;
  return Math.round((queues.value.partialPayments / total) * 100);
});

function formatUgx(value) {
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatTimestamp(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}
</script>
