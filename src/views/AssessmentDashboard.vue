<template>
  <div class="space-y-6">
    <div><p class="text-xs uppercase tracking-widest text-admin-primary font-semibold">INSTRUCTOR CONTROL</p><h1 class="text-2xl font-bold text-slate-900">Assessment &amp; Grading Integration</h1><p class="text-sm text-slate-500">Compile live learner performance, stress-to-error correlation, throughput, and malpractice gates.</p></div>
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <section class="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
        <div class="flex justify-between items-center mb-4">
          <h2 class="font-bold">Active multi-tenant sessions</h2>
          <button class="px-3 py-2 rounded-lg bg-admin-primary text-white text-sm" @click="recompute">Re-compute rubric</button>
        </div>
        <div class="space-y-2">
          <button v-for="session in sessions" :key="session.sessionToken" class="w-full text-left rounded-lg border p-3 flex justify-between items-center" :class="session.grade === 'F-MALPRACTICE' ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-admin-primary'" @click="selectSession(session)">
            <span><b>{{ session.studentName }}</b>
              <small class="block text-slate-500">{{ session.sessionToken }} · {{ session.status }}</small>
            </span>
            <span class="font-bold" :class="session.grade === 'F-MALPRACTICE' ? 'text-red-600' : 'text-slate-800'">{{ session.score }}/1000 · {{ session.grade }}</span>
          </button>
        </div>
        <div class="mt-5 grid grid-cols-3 gap-3">
          <div class="rounded-lg bg-slate-50 p-3">
            <small class="text-slate-500">Grade mean</small>
            <b class="block text-xl">{{ aggregate.overallGradeMean }}</b>
          </div>
          <div class="rounded-lg bg-slate-50 p-3">
            <small class="text-slate-500">Lockouts</small>
            <b class="block text-xl text-red-600">{{ aggregate.activeMalpracticeLockouts }}</b>
          </div>
          <div class="rounded-lg bg-slate-50 p-3">
            <small class="text-slate-500">Sandboxes</small>
            <b class="block text-xl">{{ aggregate.retainedClassCount }}</b>
          </div>
        </div>
      </section>
      <section class="bg-slate-900 text-white rounded-2xl p-5">
        <h2 class="font-bold mb-4">Rubric weights</h2>
        <label v-for="field in rubricFields" :key="field.key" class="block text-sm mb-4">
          <span class="flex justify-between">
            <span>{{ field.label }}</span>
            <b>{{ config[field.key] }}%</b>
          </span>
          <input v-model.number="config[field.key]" type="range" min="0" max="100" class="w-full accent-cyan-400" />
        </label>
        <p class="text-xs" :class="weightTotal === 100 ? 'text-emerald-300' : 'text-red-300'">Total: {{ weightTotal }}% (must equal 100%)</p>
        <button class="mt-4 px-3 py-2 rounded-lg bg-cyan-500 text-slate-950 text-sm" @click="saveConfig" :disabled="weightTotal !== 100">Save scoring model</button>
      </section>
    </div>
    <section v-if="selectedSession" class="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div class="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 class="font-bold mb-4">Stress-to-error correlation</h2>
        <div class="flex items-end gap-2 h-48 border-b border-l border-slate-200 px-3"> 
          <div v-for="point in correlation.points" :key="point.recordedAt" class="flex-1 flex flex-col justify-end items-center gap-1">
            <span class="text-[10px] text-slate-500">{{ point.yieldPercentage }}%</span>
            <div class="w-full rounded-t bg-admin-primary" :style="{ height: `${Math.max(6, 100 - point.yieldPercentage)}%` }" :title="`λ ${point.lambdaOrdersPerHour}/hr · Ω ${point.omega}`"></div>
            <small class="text-[10px]">{{ point.lambdaOrdersPerHour }}</small>
          </div>
        </div>
        <p class="mt-4 text-sm">Cognitive breakpoint: <b>{{ correlation.cognitiveBreakpointLambda || 'Not detected' }} orders/hour</b></p>
        <p class="text-sm text-slate-500">Primary vulnerability: {{ correlation.primaryVulnerability || 'None recorded' }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 class="font-bold mb-4">Throughput &amp; latency</h2>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <small class="text-slate-500">Processed</small>
            <b class="block text-2xl">{{ throughput.totalProcessed }}</b>
          </div>
          <div>
            <small class="text-slate-500">In flight</small>
            <b class="block text-2xl">{{ throughput.inFlight }}</b>
          </div>
          <div>
            <small class="text-slate-500">Mean latency</small>
            <b class="block text-2xl">{{ throughput.meanLatencySeconds }}s</b>
          </div>
          <div>
            <small class="text-slate-500">SLA variance</small>
            <b class="block text-2xl" :class="throughput.efficiencyVariancePercent > 0 ? 'text-orange-600' : 'text-emerald-600'">{{ throughput.efficiencyVariancePercent }}%</b>
          </div>
        </div>
        <button class="mt-5 px-3 py-2 rounded-lg bg-slate-800 text-white text-sm" @click="hardStop">Test malpractice hard-stop</button>
      </div>
    </section>
    <p v-if="message" class="text-sm text-emerald-700">{{ message }}</p>
    <p v-if="error" class="text-sm text-red-700">{{ error }}</p>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
import { api } from '@/services/api';
import { onSocketEvent, offSocketEvent } from '@/services/socket';
const sessions = ref([]); const aggregate = ref({ overallGradeMean: 0, activeMalpracticeLockouts: 0, retainedClassCount: 0 }); const selectedSession = ref(null); const correlation = ref({ points: [], cognitiveBreakpointLambda: null, primaryVulnerability: null }); const throughput = ref({ totalProcessed: 0, inFlight: 0, meanLatencySeconds: 0, efficiencyVariancePercent: 0 }); const message = ref(''); const error = ref('');
const config = reactive({ clinicalSafetyPercent: 40, operationalThroughputPercent: 30, spatialLayoutPercent: 20, financialOverheadPercent: 10, enforceImmediateHardStopZero: true, syncSharedLiabilityLogs: true, lambdaInterval: 5, slaCeilingSeconds: 30 });
const rubricFields = [{ key: 'clinicalSafetyPercent', label: 'Clinical safety' }, { key: 'operationalThroughputPercent', label: 'Operational throughput' }, { key: 'spatialLayoutPercent', label: 'Spatial logic' }, { key: 'financialOverheadPercent', label: 'Financial overhead' }];
const weightTotal = computed(() => rubricFields.reduce((sum, field) => sum + Number(config[field.key]), 0));
async function load() { try { const response = await api.get('/assessment/dashboard'); const data = response.data.data || response.data; Object.assign(config, data.config || {}); sessions.value = data.sessions || []; aggregate.value = data.classAggregate || aggregate.value; if (sessions.value[0]) await selectSession(sessions.value[0]); } catch (e) { error.value = 'Unable to load assessment dashboard.'; } }
async function selectSession(session) { selectedSession.value = session; const [corr, metrics] = await Promise.all([api.get('/assessment/reports/' + session.sessionToken), api.get('/assessment/throughput/' + session.sessionToken)]); const report = corr.data.data || corr.data; correlation.value = report.stressToErrorCorrelation || correlation.value; throughput.value = metrics.data.data || metrics.data; }
async function saveConfig() { try { await api.patch('/assessment/config', config); message.value = 'Rubric model saved.'; } catch (e) { error.value = e.response?.data?.message || 'Rubric weights rejected.'; } }
async function recompute() { await load(); message.value = 'Rubric scores recomputed.'; }
async function hardStop() { if (!selectedSession.value) return; await api.post('/assessment/evaluate', { sessionToken: selectedSession.value.sessionToken, fatalError: 'ERR_CLIN_CONTRAINDICATION_FATAL', errorDescription: 'Instructor hard-stop test' }); await load(); message.value = 'Malpractice hard-stop applied.'; }
const assessmentUpdate = (payload) => { if (payload?.report?.aggregateGrades?.gradeCodeStatus === 'F-MALPRACTICE') message.value = `MALPRACTICE VERIFIED: ${payload.session?.sessionToken || 'session'} locked and score zeroed.`; load(); };
onMounted(() => { load(); onSocketEvent('assessment_update', assessmentUpdate); });
onUnmounted(() => offSocketEvent('assessment_update', assessmentUpdate));
</script>
