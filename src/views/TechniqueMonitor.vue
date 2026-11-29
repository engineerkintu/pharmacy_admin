<template>
<div class="space-y-6">
    <div>
        <p class="text-xs uppercase tracking-widest text-admin-primary font-semibold">STAFF TECHNIQUE MONITOR</p>
        <h1 class="text-2xl font-bold">Physical &amp; Chemical Sandbox</h1>
        <p class="text-sm text-slate-500">Review kinematic, pressure, spill, TPN, and displacement safety state for a simulation session.</p>
    </div>
    <div class="flex gap-2">
        <input v-model="sessionToken" class="border rounded-lg p-2 flex-1" placeholder="session token" />
        <button class="bg-admin-primary text-white px-4 py-2 rounded-lg" @click="load">Load</button>
    </div>
    <section v-if="data" class="grid md:grid-cols-3 gap-4">
        <div class="bg-white border rounded-2xl p-5">
            <small>Pressure</small>
            <b class="block text-3xl">{{ data.state.pressureAtm }} atm</b>
            <p>Resistance {{ data.state.plungerResistancePercent }}%</p>
        </div>
        <div class="bg-white border rounded-2xl p-5">
            <small>Needle</small>
            <b class="block text-3xl">{{ data.state.needle?.angleDegrees || 0 }}°</b>
            <p>{{ data.state.needle?.status || 'Not punctured' }}</p>
        </div>
        <div class="bg-white border rounded-2xl p-5">
            <small>TPN saturation</small>
            <b class="block text-3xl">{{ data.state.tpn?.saturationRatio || 0 }}</b>
            <p>{{ data.state.tpn?.precipitation ? 'PRECIPITATION' : 'Clear solution' }}</p>
        </div>
    </section>
    <section v-if="data" class="bg-slate-900 text-white rounded-2xl p-5">
        <h2 class="font-bold mb-4">Safety events</h2>
        <p v-if="!data.auditLog.length" class="text-slate-400">No technique exceptions recorded.</p>
        <p v-for="entry in data.auditLog" :key="entry.recordedAt + entry.code" class="border-b border-slate-700 py-2 text-sm">
            <b>{{ entry.code }}</b> — {{ entry.message }}
        </p>
    </section>
</div>
</template>
<script setup>
import { ref } from 'vue';
import { api } from '@/services/api';
const sessionToken = ref('active_run'); const data = ref(null);
async function load() { const response = await api.get(`/physical-sandbox/${encodeURIComponent(sessionToken.value)}`); data.value = response.data.data || response.data; }
</script>
