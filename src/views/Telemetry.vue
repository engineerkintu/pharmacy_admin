<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-xs font-bold tracking-widest text-admin-primary">TRAFFIC SHAPER / TELEMETRY ENGINE</p>
        <h1 class="mt-1 text-3xl font-bold text-slate-900">Queue Congestion Monitor</h1>
        <p class="mt-1 text-sm text-slate-500">Monitor node saturation, tune thresholds, and apply operational interventions.</p>
      </div>
      <div class="flex items-center gap-3">
        <span class="rounded-full px-3 py-1.5 text-xs font-bold" :class="connected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'">
          <span class="mr-1 inline-block h-2 w-2 rounded-full" :class="connected ? 'bg-emerald-500' : 'bg-amber-500'"></span>
          {{ connected ? 'LIVE' : 'SYNCING' }}
        </span>
        <button class="btn-admin-secondary text-sm" @click="load" :disabled="loading">{{ loading ? 'Refreshing…' : 'Refresh' }}</button>
      </div>
    </div>

    <div v-if="message" class="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ message }}</div>
    <div v-if="error" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</div>

    <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <section class="card-admin p-6">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="text-lg font-bold text-slate-900">Component Interface Monitor</h2>
          <span class="text-xs text-slate-500">{{ nodes.length }} nodes</span>
        </div>
        <div class="space-y-4">
          <div v-for="node in nodes" :key="node.id" class="rounded-xl border border-slate-200 p-4">
            <div class="mb-2 flex items-center justify-between gap-3">
              <div>
                <p class="font-medium text-slate-900">{{ node.name }}</p>
                <p class="text-xs text-slate-500">{{ node.badgeLabel }} · {{ node.status }}</p>
              </div>
              <span class="rounded-full px-2.5 py-1 text-xs font-semibold" :style="{ backgroundColor: color(node.visualState) + '1A', color: color(node.visualState) }">{{ node.visualState }}</span>
            </div>
            <div class="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div class="h-full rounded-full transition-all" :style="{ width: `${Math.min(100, node.saturationRatio)}%`, backgroundColor: color(node.visualState) }"></div>
            </div>
            <div class="mt-2 flex justify-between text-xs text-slate-500">
              <span>{{ node.saturationRatio }}% saturated</span>
              <span>Delay {{ node.averageDelay }}s avg</span>
            </div>
          </div>
          <div v-if="!nodes.length" class="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No telemetry nodes available.</div>
        </div>
      </section>

      <section class="card-admin p-6">
        <h2 class="mb-4 text-lg font-bold text-slate-900">Alert Threshold Controls</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label class="text-sm text-slate-700">
            <span class="mb-1 block font-medium">Amber warning (%)</span>
            <input class="input-admin w-full" v-model.number="config.amberWarningThresholdPercent" type="number" min="1" max="99" />
          </label>
          <label class="text-sm text-slate-700">
            <span class="mb-1 block font-medium">Critical gate (%)</span>
            <input class="input-admin w-full" v-model.number="config.criticalFlashingRedThresholdPercent" type="number" min="1" max="100" />
          </label>
          <label class="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
            <input v-model="config.enforceUpstreamBackpressureThrottle" type="checkbox" class="rounded border-slate-300" />
            Enable upstream router flow throttle
          </label>
          <label class="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
            <input v-model="config.acceleratePatienceDecayOnCritical" type="checkbox" class="rounded border-slate-300" />
            Accelerate patience decay on critical alerts
          </label>
          <label class="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
            <input v-model="config.suppressMarkersOnBlindExam" type="checkbox" class="rounded border-slate-300" />
            Hide markers during blind exam
          </label>
          <button class="btn-admin-primary sm:col-span-2" @click="saveConfig" :disabled="savingConfig">{{ savingConfig ? 'Saving…' : 'Update congestion firewall' }}</button>
        </div>
      </section>
    </div>

    <section class="card-admin p-6">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-lg font-bold text-slate-900">Workspace Metric Grid</h2>
        <p class="text-xs text-slate-500">QoS latency: {{ qos.combinedWorkflowLatency?.toFixed?.(2) ?? 0 }}s · Bottlenecks: {{ qos.activeBottlenecks ?? 0 }}</p>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div v-for="node in nodes" :key="node.id" class="relative rounded-xl border-2 bg-white p-5 transition hover:shadow-md" :style="{ borderColor: color(node.visualState) }">
          <span class="text-[11px] font-mono text-slate-400">{{ node.id }}</span>
          <strong class="mt-3 block text-slate-900">{{ node.name }}</strong>
          <p class="mt-1 text-sm text-slate-500">{{ node.currentPackets }}/{{ node.maxCapacity }} packets</p>
          <div class="mt-3 flex items-center justify-between text-xs">
            <span class="font-medium" :style="{ color: color(node.visualState) }">{{ node.visualState }}</span>
            <span class="text-slate-500">{{ node.saturationRatio }}%</span>
          </div>
          <span v-if="node.visualState !== 'Green' && !config.suppressMarkersOnBlindExam" class="absolute -right-2 -top-2 rounded-md bg-slate-800 px-2 py-1 text-[11px] font-semibold text-white shadow">{{ node.badgeLabel }}</span>
        </div>
      </div>
    </section>

    <section class="card-admin p-6">
      <h2 class="mb-4 text-lg font-bold text-slate-900">Systemic Stress Interventions</h2>
      <div class="grid gap-6 lg:grid-cols-2">
        <div>
          <p class="mb-3 text-sm text-slate-500">Select a roster asset, then apply it to the target bottleneck.</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="staff in staffRoster"
              :key="staff.staffEntityId"
              class="rounded-lg border px-3 py-2 text-sm transition"
              :class="selectedStaff === staff.staffEntityId ? 'border-admin-primary bg-admin-primary/10 text-admin-primary' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'"
              @click="selectedStaff = staff.staffEntityId"
            >
              <span class="font-medium">{{ staff.title || staff.name }}</span>
              <span class="text-slate-500"> · {{ staff.efficiencyMultiplier ?? staff.efficiency }}×</span>
            </button>
          </div>
          <div class="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            <p>Assigned origin: <b class="text-slate-900">{{ selectedStaffMember?.assignedNodeId || '—' }}</b></p>
            <p class="mt-1">Payroll Opex: <b class="text-slate-900">$114.50/hr</b> · Retained pool: <b class="text-slate-900">$17,500</b></p>
          </div>
        </div>
        <div class="space-y-3">
          <label class="block text-sm text-slate-700">
            <span class="mb-1 block font-medium">Target node</span>
            <select v-model="targetNodeId" class="input-admin w-full">
              <option v-for="node in nodes" :key="node.id" :value="node.id">{{ node.name }}</option>
            </select>
          </label>
          <label class="flex items-center gap-2 text-sm text-slate-700"><input v-model="backpressure" type="checkbox" class="rounded border-slate-300" /> Engage upstream backpressure buffer</label>
          <label class="flex items-center gap-2 text-sm text-slate-700"><input v-model="robotUpgrade" type="checkbox" class="rounded border-slate-300" /> Force redundant robot upgrade</label>
          <label v-if="robotUpgrade" class="block text-sm text-slate-700">
            <span class="mb-1 block font-medium">CapEx deduction (USD)</span>
            <input v-model.number="capex" class="input-admin w-full" type="number" min="0" />
          </label>
          <button class="btn-admin-primary w-full" @click="executeIntervention" :disabled="intervening">{{ intervening ? 'Applying…' : 'Execute dynamic intervention' }}</button>
          <p v-if="interventionMessage" class="text-sm" :class="interventionError ? 'text-red-600' : 'text-emerald-700'">{{ interventionMessage }}</p>
        </div>
      </div>
    </section>

    <section class="card-admin p-6">
      <h2 class="mb-4 text-lg font-bold text-slate-900">Capacity Tuning</h2>
      <div class="grid gap-3 md:grid-cols-2">
        <div v-for="node in nodes" :key="node.id" class="flex items-center justify-between gap-4 rounded-xl border border-slate-200 px-4 py-3 text-sm">
          <div>
            <p class="font-medium text-slate-900">{{ node.name }}</p>
            <p class="text-xs text-slate-500">Current: {{ node.currentPackets }}/{{ node.maxCapacity }}</p>
          </div>
          <select class="input-admin w-24" :value="node.maxCapacity" @change="updateCapacity(node, $event.target.value)" :disabled="capacitySaving === node.id">
            <option v-for="value in [5, 10, 15, 20, 25, 50]" :key="value" :value="value">{{ value }}</option>
          </select>
        </div>
      </div>
    </section>

    <div class="flex flex-wrap gap-3">
      <button class="btn-admin-primary" @click="resetAlarms" :disabled="resetting">{{ resetting ? 'Resetting…' : 'Reset alarm states' }}</button>
      <button class="btn-admin-secondary" @click="dumpLogs" :disabled="dumping">{{ dumping ? 'Exporting…' : 'Dump logs' }}</button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { api } from '@/services/api';
import { getSocket, onSocketEvent, offSocketEvent } from '@/services/socket';

const connected = ref(false);
const loading = ref(false);
const savingConfig = ref(false);
const resetting = ref(false);
const dumping = ref(false);
const intervening = ref(false);
const capacitySaving = ref('');
const message = ref('');
const error = ref('');
const interventionMessage = ref('');
const interventionError = ref(false);

const config = ref({
  amberWarningThresholdPercent: 50,
  criticalFlashingRedThresholdPercent: 80,
  enforceUpstreamBackpressureThrottle: true,
  acceleratePatienceDecayOnCritical: true,
  glowSpreadRadiusPixels: 8,
  suppressMarkersOnBlindExam: false,
});
const nodes = ref([]);
const staffRoster = ref([]);
const qos = ref({});
const selectedStaff = ref('');
const targetNodeId = ref('');
const backpressure = ref(true);
const robotUpgrade = ref(false);
const capex = ref(0);

const selectedStaffMember = computed(() => staffRoster.value.find((s) => s.staffEntityId === selectedStaff.value));

const color = (state) => (state === 'FlashingRed' ? '#ef4444' : state === 'Amber' ? '#f59e0b' : '#10b981');

function applySnapshot(value) {
  if (!value) return;
  nodes.value = value.nodes || [];
  config.value = { ...config.value, ...(value.config || {}) };
  staffRoster.value = value.staffRoster || [];
  qos.value = value.qos || {};
  if (!selectedStaff.value && staffRoster.value.length) selectedStaff.value = staffRoster.value[0].staffEntityId;
  if (!targetNodeId.value && nodes.value.length) {
    const bottleneck = nodes.value.find((n) => n.visualState !== 'Green');
    targetNodeId.value = (bottleneck || nodes.value[0]).id;
  }
}

async function load() {
  loading.value = true; error.value = '';
  try {
    const response = await api.get('/telemetry/snapshot');
    applySnapshot(response.data?.data || response.data);
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to load telemetry snapshot';
  } finally { loading.value = false; }
}

async function saveConfig() {
  savingConfig.value = true; error.value = ''; message.value = '';
  try {
    await api.patch('/telemetry/config', config.value);
    message.value = 'Telemetry configuration updated.';
    await load();
  } catch (err) { error.value = err.response?.data?.message || 'Failed to update telemetry config'; }
  finally { savingConfig.value = false; }
}

async function updateCapacity(node, value) {
  capacitySaving.value = node.id; error.value = ''; message.value = '';
  try {
    await api.patch(`/telemetry/nodes/${node.id}/capacity`, { maxCapacity: Number(value) });
    message.value = `Capacity updated for ${node.name}.`;
    await load();
  } catch (err) { error.value = err.response?.data?.message || 'Failed to update node capacity'; }
  finally { capacitySaving.value = ''; }
}

async function resetAlarms() {
  resetting.value = true; error.value = ''; message.value = '';
  try {
    await api.post('/telemetry/alarms/reset');
    message.value = 'Alarm states reset.';
    await load();
  } catch (err) { error.value = err.response?.data?.message || 'Failed to reset alarms'; }
  finally { resetting.value = false; }
}

async function dumpLogs() {
  dumping.value = true; error.value = ''; message.value = '';
  try {
    const response = await api.post('/telemetry/logs/dump');
    const payload = response.data?.data || response.data;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `telemetry-logs-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
    message.value = 'Telemetry logs exported.';
  } catch (err) { error.value = err.response?.data?.message || 'Failed to dump telemetry logs'; }
  finally { dumping.value = false; }
}

async function executeIntervention() {
  intervening.value = true; interventionMessage.value = ''; interventionError.value = false; error.value = '';
  const staff = selectedStaffMember.value;
  try {
    const response = await api.post('/telemetry/interventions/execute', {
      targetNodeId: targetNodeId.value,
      staffEntityId: selectedStaff.value,
      originCoordinateNodeId: staff?.assignedNodeId,
      efficiencyModifier: staff?.efficiencyMultiplier ?? 1,
      engageUpstreamBackpressure: backpressure.value,
      temporaryCacheBufferCeiling: 20,
      executeRoboticFailover: robotUpgrade.value,
      deployedHardwareModel: robotUpgrade.value ? 'Automated Retail Counting Sorter' : undefined,
      financialCapexDeductionUsd: robotUpgrade.value ? Number(capex.value || 0) : 0,
    });
    const payload = response.data?.data || response.data;
    if (payload?.snapshot) applySnapshot(payload.snapshot);
    else await load();
    interventionMessage.value = 'Intervention applied and synchronized.';
  } catch (err) {
    interventionError.value = true;
    interventionMessage.value = err.response?.data?.message || err.message || 'Intervention rejected.';
  } finally { intervening.value = false; }
}

function onTelemetryUpdate(event) {
  if (event?.snapshot) applySnapshot(event.snapshot);
  else if (event?.nodes) applySnapshot(event);
}

let socket;
function onConnect() { connected.value = true; }
function onDisconnect() { connected.value = false; }

onMounted(async () => {
  await load();
  socket = getSocket();
  connected.value = !!socket?.connected;
  socket?.on('connect', onConnect);
  socket?.on('disconnect', onDisconnect);
  onSocketEvent('telemetry_update', onTelemetryUpdate);
});

onUnmounted(() => {
  socket?.off('connect', onConnect);
  socket?.off('disconnect', onDisconnect);
  offSocketEvent('telemetry_update', onTelemetryUpdate);
});
</script>
