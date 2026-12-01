<template>
  <section class="min-h-screen">
    <div class="mx-auto max-w-7xl space-y-6 py-2">
      <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-admin-primary">NDA Registry</p>
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-slate-900">National Drug Catalog</h1>
          <p class="mt-1 text-sm text-slate-500">Browse, review, and manage Uganda NDA-approved medications.</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm">
            <span class="font-semibold text-slate-900">{{ filteredDrugs.length }}</span>
            <span class="text-slate-500"> drugs</span>
          </div>
        </div>
      </header>

      <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div class="relative">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input v-model="searchQuery" type="text" placeholder="Search by brand, generic name, class..." class="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-admin-primary focus:bg-white focus:ring-2 focus:ring-admin-primary/15" @input="onSearchInput" />
          <button v-if="searchQuery" @click="clearSearch" class="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Clear search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
      </div>

      <div v-if="error" class="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error }}</div>

      <div v-if="loading" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div v-for="i in 6" :key="i" class="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white"></div>
      </div>

      <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <article v-for="drug in filteredDrugs" :key="drug.id" class="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-admin-primary/30 hover:shadow-md">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <p class="truncate text-xs font-medium uppercase tracking-wide text-slate-400">{{ drug.chemicalConcept?.therapeutic_class || drug.therapeutic_class || 'Unclassified' }}</p>
              <h3 class="mt-1 truncate text-lg font-semibold text-slate-900" :title="drug.brand_name">{{ drug.brand_name }}</h3>
              <p class="truncate text-sm text-slate-500" :title="drug.chemicalConcept?.generic_name">{{ drug.chemicalConcept?.generic_name || 'Generic name unavailable' }}</p>
            </div>
            <span :class="statusClass(drug.market_status)" class="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium">{{ statusLabel(drug.market_status) }}</span>
          </div>

          <dl class="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div><dt class="text-slate-400">Form</dt><dd class="font-medium text-slate-700">{{ drug.dosage_form || '—' }}</dd></div>
            <div><dt class="text-slate-400">Strength</dt><dd class="font-medium text-slate-700">{{ drug.strength || '—' }}</dd></div>
            <div><dt class="text-slate-400">Route</dt><dd class="font-medium text-slate-700">{{ drug.route_of_administration || '—' }}</dd></div>
            <div><dt class="text-slate-400">Manufacturer</dt><dd class="truncate font-medium text-slate-700" :title="drug.manufacturer">{{ drug.manufacturer || '—' }}</dd></div>
          </dl>

          <div class="mt-5 flex gap-2 border-t border-slate-100 pt-4">
            <button class="flex-1 rounded-lg bg-admin-primary px-3 py-2 text-sm font-medium text-white transition hover:bg-admin-primaryHover" @click="viewDetails(drug)">View details</button>
            <button v-if="drug.is_active && canReview" class="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50" @click="markDiscontinued(drug)">Discontinue</button>
          </div>
        </article>
      </div>

      <div v-if="!loading && !error && filteredDrugs.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <p class="text-base font-medium text-slate-700">{{ searchQuery ? `No drugs found matching "${searchQuery}"` : 'No drugs found in the catalog.' }}</p>
        <p class="mt-1 text-sm text-slate-500">Try a different search term or import registry data.</p>
      </div>

      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 class="font-semibold text-slate-900">Catalog source notice</h2>
        <p class="mt-2 text-sm text-slate-500">{{ sourceNotice }}</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button class="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="downloadCatalog('json')">Export JSON</button>
          <button class="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="downloadCatalog('csv')">Export CSV</button>
        </div>
      </section>

      <section v-if="canEdit" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 class="font-semibold text-slate-900">NDA registry import</h2>
        <p class="mt-1 text-sm text-slate-500">Paste an official JSON array or CSV export. Include source metadata for auditability.</p>
        <textarea v-model="importContent" class="mt-3 min-h-32 w-full rounded-xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/15" placeholder='[{"generic_name":"Amoxicillin","brand_name":"Amoxil"}]'></textarea>
        <div class="mt-3 grid gap-3 md:grid-cols-3"><input v-model="importSourceName" class="rounded-lg border border-slate-200 p-2.5 text-sm" placeholder="Source name" /><input v-model="importSourceUrl" class="rounded-lg border border-slate-200 p-2.5 text-sm" placeholder="Source URL" /><input v-model="importVersion" class="rounded-lg border border-slate-200 p-2.5 text-sm" placeholder="Registry version" /></div>
        <button class="mt-3 rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryHover disabled:opacity-50" :disabled="importing" @click="importCatalog">{{ importing ? 'Importing…' : 'Import registry data' }}</button>
        <p v-if="importMessage" class="mt-2 text-sm text-emerald-700">{{ importMessage }}</p>
      </section>
    </div>

    <div v-if="selectedDrug" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" @click.self="selectedDrug = null">
      <div class="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true">
        <div class="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">{{ selectedDrug.chemicalConcept?.therapeutic_class || 'Unclassified' }}</p>
            <h2 class="text-2xl font-bold text-slate-900">{{ selectedDrug.brand_name }}</h2>
            <p class="text-sm text-slate-500">{{ selectedDrug.chemicalConcept?.generic_name || 'Generic name unavailable' }}</p>
          </div>
          <div class="flex items-center gap-2">
            <span :class="statusClass(selectedDrug.market_status)" class="rounded-full px-2.5 py-1 text-xs font-medium">{{ statusLabel(selectedDrug.market_status) }}</span>
            <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" @click="selectedDrug = null" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
          </div>
        </div>
        <div class="space-y-6 px-6 py-6">
          <section>
            <h3 class="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">Product information</h3>
            <dl class="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div><dt class="text-slate-500">Dosage form</dt><dd class="font-medium text-slate-900">{{ selectedDrug.dosage_form || '—' }}</dd></div>
              <div><dt class="text-slate-500">Strength</dt><dd class="font-medium text-slate-900">{{ selectedDrug.strength || '—' }}</dd></div>
              <div><dt class="text-slate-500">Route</dt><dd class="font-medium text-slate-900">{{ selectedDrug.route_of_administration || '—' }}</dd></div>
              <div><dt class="text-slate-500">Manufacturer</dt><dd class="font-medium text-slate-900">{{ selectedDrug.manufacturer || '—' }}</dd></div>
              <div><dt class="text-slate-500">NDA Reg.</dt><dd class="font-medium text-slate-900">{{ selectedDrug.productPackagings?.[0]?.nda_reg_num || '—' }}</dd></div>
              <div><dt class="text-slate-500">Package</dt><dd class="font-medium text-slate-900">{{ selectedDrug.productPackagings?.[0]?.package_size || '—' }}</dd></div>
            </dl>
          </section>
          <section>
            <h3 class="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">Clinical guidance</h3>
            <dl class="grid gap-4 text-sm sm:grid-cols-2">
              <div class="rounded-xl bg-slate-50 p-4"><dt class="text-slate-500">Standard posology</dt><dd class="mt-1 font-medium text-slate-900">{{ selectedDrug.standard_posology || '—' }}</dd></div>
              <div class="rounded-xl bg-slate-50 p-4"><dt class="text-slate-500">Max daily dose</dt><dd class="mt-1 font-medium text-slate-900">{{ selectedDrug.max_daily_dose_limit || '—' }}</dd></div>
              <div class="rounded-xl bg-slate-50 p-4 sm:col-span-2"><dt class="text-slate-500">Administration instructions</dt><dd class="mt-1 font-medium text-slate-900">{{ selectedDrug.administration_instructions || '—' }}</dd></div>
            </dl>
          </section>
          <section v-if="selectedDrug.productPackagings?.length">
            <h3 class="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">Packaging & media</h3>
            <div class="rounded-xl border border-slate-200 p-4 text-sm">
              <p><span class="text-slate-500">Physical description:</span> <span class="text-slate-900">{{ selectedDrug.productPackagings[0].physical_description_metatags || '—' }}</span></p>
              <p class="mt-2"><span class="text-slate-500">Media license:</span> <span class="font-medium text-slate-900">{{ selectedDrug.productPackagings[0].media_license_status || '—' }}</span></p>
            </div>
          </section>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '@/services/api';

const searchQuery = ref('');
const error = ref(null);
const drugs = ref([]);
const loading = ref(false);
const selectedDrug = ref(null);
const sourceNotice = ref('National Drug Catalog sources: Uganda National Drug Authority registry, official NDA product records, manufacturer product information, and pharmacist-reviewed regulatory updates. Verify each entry against its cited source before clinical use.');
const importContent = ref('');
const importSourceName = ref('Uganda National Drug Authority registry');
const importSourceUrl = ref('');
const importVersion = ref('');
const importMessage = ref('');
const importing = ref(false);
const role = JSON.parse(localStorage.getItem('user') || '{}').role;
const canEdit = ['admin', 'super_admin'].includes(role);
const canReview = canEdit || role === 'pharmacist';

const filteredDrugs = computed(() => {
  if (!searchQuery.value) return drugs.value;
  const q = searchQuery.value.toLowerCase();
  return drugs.value.filter((drug) =>
    (drug.generic_name || drug.chemicalConcept?.generic_name || '').toLowerCase().includes(q) ||
    (drug.brand_name || '').toLowerCase().includes(q) ||
    (drug.therapeutic_class || drug.chemicalConcept?.therapeutic_class || '').toLowerCase().includes(q),
  );
});

const statusLabel = (status) => ({ Active: 'Active', Discontinued: 'Discontinued', Recalled: 'Recalled', 'On National Shortage': 'Shortage' }[status] || status || 'Unknown');
const statusClass = (status) => ({
  Active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Discontinued: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
  Recalled: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  'On National Shortage': 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
}[status] || 'bg-slate-100 text-slate-700 ring-1 ring-slate-200');

const fetchDrugs = async (query = '') => {
  loading.value = true;
  error.value = null;
  try {
    const params = {};
    if (query.trim()) params.search = query.trim();
    const response = await api.get('/drug-concept/manufactured', { params });
    drugs.value = response.data?.data?.data || response.data?.data || [];
  } catch (err) {
    error.value = err.response?.data?.message || err.message || 'Failed to load drugs';
    drugs.value = [];
  } finally {
    loading.value = false;
  }
};

const onSearchInput = async (e) => { await fetchDrugs(e?.target?.value ?? searchQuery.value); };
const clearSearch = async () => { searchQuery.value = ''; await fetchDrugs(''); };
onMounted(() => { fetchDrugs(''); });

const downloadCatalog = async (format) => {
  try {
    const response = await api.get(`/drug-catalog/export?format=${format}`);
    const body = format === 'csv' ? response.data.content : JSON.stringify(response.data, null, 2);
    const blob = new Blob([body], { type: format === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `uganda-national-drug-catalog.${format}`; link.click(); URL.revokeObjectURL(url);
  } catch (err) { error.value = err.response?.data?.message || 'Failed to export catalog'; }
};

const importCatalog = async () => {
  importing.value = true; importMessage.value = ''; error.value = null;
  try {
    const isCsv = importContent.value.trim().split('\n')[0].includes(',') && !importContent.value.trim().startsWith('[');
    const response = await api.post('/drug-catalog/import', { format: isCsv ? 'csv' : 'json', content: isCsv ? importContent.value : undefined, records: isCsv ? undefined : JSON.parse(importContent.value), sourceName: importSourceName.value, sourceUrl: importSourceUrl.value, registryVersion: importVersion.value });
    importMessage.value = `Imported ${response.data.imported} records (${response.data.created} created, ${response.data.updated} updated).`;
    importContent.value = ''; await fetchDrugs(searchQuery.value);
  } catch (err) { error.value = err.response?.data?.message || 'Failed to import registry data'; }
  finally { importing.value = false; }
};

const viewDetails = (drug) => { selectedDrug.value = drug; };

const markDiscontinued = async (drug) => {
  try {
    await api.post(`/drug-catalog/${drug.chemical_concept_id || drug.chemicalConcept?.id}/status`, { status: 'Discontinued' });
    await fetchDrugs(searchQuery.value);
  } catch (err) { error.value = err.response?.data?.message || err.message || 'Failed to update drug status'; }
};
</script>
