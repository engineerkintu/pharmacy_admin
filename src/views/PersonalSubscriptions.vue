<template>
  <section class="max-w-7xl mx-auto space-y-6">
    <header>
      <h1 class="text-3xl font-bold text-slate-900">Personal subscriptions</h1>
      <p class="text-slate-600 mt-1">PharmExcel Global staff view for personal accounts, provider references, expiry and scheduled data deletion.</p>
    </header>
    <div v-if="message" class="p-3 rounded-lg bg-green-100 text-green-800">{{ message }}</div>
    <div class="bg-white rounded-xl border border-slate-200 overflow-auto">
      <table class="w-full text-sm">
        <thead class="bg-slate-50">
          <tr>
            <th class="text-left p-3">Account</th>
            <th class="text-left p-3">Plan</th>
            <th class="text-left p-3">Payment</th>
            <th class="text-left p-3">Status</th>
            <th class="text-left p-3">Expires</th>
            <th class="p-3"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="subscription in subscriptions" :key="subscription.id" class="border-t">
            <td class="p-3 font-mono">{{ subscription.userId }}</td>
            <td class="p-3">{{ subscription.planCode }} · {{ subscription.currency }} {{ subscription.amount }}</td>
            <td class="p-3">{{ subscription.paymentMethod }}<br>
              <span class="text-xs text-slate-500">{{ subscription.paymentReference || 'pending' }}</span>
            </td>
            <td class="p-3">{{ subscription.status }}</td>
            <td class="p-3">{{ subscription.expiresAt ? new Date(subscription.expiresAt).toLocaleString() : '—' }}</td>
            <td class="p-3">
              <button v-if="subscription.status === 'active'" class="text-red-700" @click="expire(subscription.id)">Expire access</button>
            </td>
          </tr>
          <tr v-if="!subscriptions.length">
            <td colspan="6" class="p-6 text-center text-slate-500">No personal subscriptions.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
<script setup>
import { onMounted, ref } from 'vue'; import { api } from '@/services/api';
const subscriptions = ref([]); const message = ref('');
const load = async () => { subscriptions.value = (await api.get('/personal-subscriptions/admin')).data; };
const expire = async (id) => { if (!window.confirm('Expire this personal account now?')) return; await api.post(`/personal-subscriptions/admin/${id}/expire`); message.value = 'Personal access expired and the two-month deletion window started.'; await load(); };
onMounted(load);
</script>
