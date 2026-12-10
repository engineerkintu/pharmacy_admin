<template>
  <section class="mx-auto max-w-7xl space-y-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-slate-900">Personal subscriptions</h1>
        <p class="mt-1 text-slate-600">PharmExcel Global staff view for personal accounts, provider references, expiry and scheduled data deletion.</p>
      </div>
      <button class="btn-admin-secondary" @click="load" :disabled="loading">{{ loading ? 'Refreshing…' : 'Refresh' }}</button>
    </header>

    <div v-if="message" class="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ message }}</div>
    <div v-if="error" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-slate-600">
            <tr>
              <th class="p-3 text-left font-medium">Account</th>
              <th class="p-3 text-left font-medium">Plan</th>
              <th class="p-3 text-left font-medium">Payment</th>
              <th class="p-3 text-left font-medium">Status</th>
              <th class="p-3 text-left font-medium">Expires</th>
              <th class="p-3 text-left font-medium">Delete after</th>
              <th class="p-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in subscriptions" :key="s.id" class="cursor-pointer border-t border-slate-100 hover:bg-slate-50/60" @click="selected = s">
              <td class="p-3">
                <div class="font-medium text-slate-900">{{ s.userEmail || s.user?.email || 'Unknown user' }}</div>
                <div class="font-mono text-xs text-slate-500">{{ s.userId }}</div>
                <div class="text-xs text-slate-500">{{ s.role }}</div>
              </td>
              <td class="p-3">
                <div class="font-medium text-slate-900">{{ s.planCode }}</div>
                <div class="text-slate-500">{{ s.currency }} {{ formatAmount(s.amount) }} · {{ s.billingCountry }}</div>
              </td>
              <td class="p-3">
                <div class="text-slate-900">{{ s.paymentMethod }}</div>
                <div class="text-xs text-slate-500">{{ s.paymentReference || 'pending' }}</div>
              </td>
              <td class="p-3">
                <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium" :class="statusClass(s.status)">{{ s.status }}</span>
              </td>
              <td class="p-3 text-slate-700">{{ formatDate(s.expiresAt) }}</td>
              <td class="p-3 text-slate-700">{{ formatDate(s.deleteAfterAt) }}</td>
              <td class="p-3 text-right">
                <button v-if="s.status === 'active'" class="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50" :disabled="expiringId === s.id" @click.stop="expire(s.id)">
                  {{ expiringId === s.id ? 'Expiring…' : 'Expire access' }}
                </button>
                <span v-else class="text-xs text-slate-400">—</span>
              </td>
            </tr>
            <tr v-if="!loading && !subscriptions.length">
              <td colspan="7" class="p-10 text-center text-slate-500">No personal subscriptions found.</td>
            </tr>
            <tr v-if="loading">
              <td colspan="7" class="p-10 text-center text-slate-500">Loading personal subscriptions…</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="selected" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" @click.self="selected = null">
      <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true">
        <div class="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Personal subscription</p>
            <h2 class="text-xl font-bold text-slate-900">{{ selected.userEmail || selected.user?.email || 'Unknown user' }}</h2>
            <p class="text-sm text-slate-500">{{ selected.role }} · {{ selected.planCode }}</p>
          </div>
          <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" @click="selected = null" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
        <div class="space-y-6 px-6 py-6">
          <dl class="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div><dt class="text-slate-500">User ID</dt><dd class="break-all font-medium text-slate-900">{{ selected.userId }}</dd></div>
            <div><dt class="text-slate-500">User name</dt><dd class="font-medium text-slate-900">{{ selected.userName || '—' }}</dd></div>
            <div><dt class="text-slate-500">Role</dt><dd class="font-medium text-slate-900">{{ selected.role || '—' }}</dd></div>
            <div><dt class="text-slate-500">Plan</dt><dd class="font-medium text-slate-900">{{ selected.planCode }}</dd></div>
            <div><dt class="text-slate-500">Period</dt><dd class="font-medium text-slate-900">{{ selected.period || '—' }}</dd></div>
            <div><dt class="text-slate-500">Billing country</dt><dd class="font-medium text-slate-900">{{ selected.billingCountry || '—' }}</dd></div>
            <div><dt class="text-slate-500">Amount</dt><dd class="font-medium text-slate-900">{{ selected.currency }} {{ formatAmount(selected.amount) }}</dd></div>
            <div><dt class="text-slate-500">Payment method</dt><dd class="font-medium text-slate-900">{{ selected.paymentMethod || '—' }}</dd></div>
            <div><dt class="text-slate-500">Payment ref</dt><dd class="font-medium text-slate-900">{{ selected.paymentReference || '—' }}</dd></div>
            <div><dt class="text-slate-500">Status</dt><dd><span class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium" :class="statusClass(selected.status)">{{ selected.status }}</span></dd></div>
            <div><dt class="text-slate-500">Starts at</dt><dd class="font-medium text-slate-900">{{ formatDate(selected.startsAt) }}</dd></div>
            <div><dt class="text-slate-500">Expires at</dt><dd class="font-medium text-slate-900">{{ formatDate(selected.expiresAt) }}</dd></div>
            <div><dt class="text-slate-500">Delete after</dt><dd class="font-medium text-slate-900">{{ formatDate(selected.deleteAfterAt) }}</dd></div>
            <div><dt class="text-slate-500">Created</dt><dd class="font-medium text-slate-900">{{ formatDate(selected.createdAt) }}</dd></div>
            <div><dt class="text-slate-500">Updated</dt><dd class="font-medium text-slate-900">{{ formatDate(selected.updatedAt) }}</dd></div>
          </dl>
          <div v-if="selected.status === 'active'" class="flex justify-end border-t border-slate-200 pt-4">
            <button class="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50" :disabled="expiringId === selected.id" @click="expire(selected.id); selected = null">
              {{ expiringId === selected.id ? 'Expiring…' : 'Expire access' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { api } from '@/services/api';
import { useToast } from '@/composables/useToast';

const { toast } = useToast();
const subscriptions = ref([]);
const loading = ref(false);
const expiringId = ref('');
const message = ref('');
const error = ref('');
const selected = ref(null);

const statusClass = (status) => ({
  active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  expired: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
  pending: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  cancelled: 'bg-red-50 text-red-700 ring-1 ring-red-200',
}[status] || 'bg-slate-100 text-slate-700 ring-1 ring-slate-200');

const formatDate = (v) => {
  if (!v) return '—';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString();
};
const formatAmount = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n.toLocaleString() : v;
};

const load = async () => {
  loading.value = true; error.value = '';
  try {
    const res = await api.get('/personal-subscriptions/admin');
    subscriptions.value = res.data?.data || res.data || [];
    if (!Array.isArray(subscriptions.value)) subscriptions.value = [];
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to load personal subscriptions';
    subscriptions.value = [];
  } finally { loading.value = false; }
};

const expire = async (id) => {
  if (!window.confirm('Expire this personal account now?')) return;
  expiringId.value = id; message.value = ''; error.value = '';
  try {
    await api.post(`/personal-subscriptions/admin/${id}/expire`);
    message.value = 'Personal access expired and the two-month deletion window started.';
    toast(message.value);
    await load();
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to expire subscription';
    toast(error.value, 'error');
  } finally { expiringId.value = ''; }
};

onMounted(load);
</script>
