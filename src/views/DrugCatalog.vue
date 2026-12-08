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
          <RouterLink v-if="canEdit" to="/catalog/register" class="btn-admin-primary">Register Drug</RouterLink>
          <button v-if="canEdit" type="button" class="btn-admin-secondary" @click="openRegistrationEditor()">Slide-Over Editor</button>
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
            <button v-if="canEdit" type="button" class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="openRegistrationEditor(drug)">Edit</button>
            <button v-if="drug.is_active && canReview" class="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50" @click="markDiscontinued(drug)">Discontinue</button>
          </div>
        </article>
      </div>

      <div v-if="!loading && !error && filteredDrugs.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <p class="text-base font-medium text-slate-700">{{ searchQuery ? `No drugs found matching "${searchQuery}"` : 'No drugs found in the catalog.' }}</p>
        <p class="mt-1 text-sm text-slate-500">Try a different search term or import registry data.</p>
      </div>

      <CatalogLicensingQueue v-if="canAdminLicense || isNdaReviewer" :can-admin-license="canAdminLicense && !isNdaReviewer" :read-only="isNdaReviewer" @approved="fetchDrugs(searchQuery)" />

      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 class="font-semibold text-slate-900">Catalog source notice</h2>
        <p class="mt-2 text-sm text-slate-500">{{ sourceNotice }}</p>
        <p class="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs font-semibold leading-5 text-blue-950"><strong>Mandatory regulatory attribution:</strong> Uganda National Drug Authority (NDA) Registry &amp; Pharmacopeial Source Attribution · official NDA product records · UNBS · official pharmacopeial sources (USP / BP / Ph. Int. where cited) · manufacturer product information · pharmacist-reviewed regulatory updates. Verify current registration + printed label before clinical use.</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button class="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="downloadCatalog('json')">Export JSON</button>
          <button class="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="downloadCatalog('csv')">Export CSV</button>
          <button v-if="canEdit" class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="bulkModalOpen = true">CSV / JSON Bulk Import &amp; Export</button>
        </div>
      </section>

      <section v-if="canEdit && !isNdaReviewer" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 class="font-semibold text-slate-900">Recent registration status</h2><p class="mt-1 text-xs text-slate-500">Newly uploaded drug packaging photos, videos, and clinical rules remain <b>Pending Pharmacist Admin Licensing &amp; Approval</b>; only Pharmacist Admin can activate.</p></section>

      <!-- Bulk Regulatory Sync modal -->
      <div v-if="bulkModalOpen && canEdit && !isNdaReviewer" class="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/45 p-4" @click.self="bulkModalOpen = false"><section class="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true" aria-label="CSV JSON Bulk Import Export Modal"><header class="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-4"><div><h2 class="font-bold">Bulk Regulatory Sync · CSV / JSON</h2><p class="text-xs text-slate-500">Sync official Uganda NDA drug lists · source metadata · rule version v2026.1</p></div><button type="button" class="admin-icon-button" @click="bulkModalOpen = false">×</button></header><div class="space-y-4 p-5"><div class="flex flex-wrap gap-2"><button class="btn-admin-secondary" @click="downloadCatalog('json')">Export JSON</button><button class="btn-admin-secondary" @click="downloadCatalog('csv')">Export CSV</button><label class="btn-admin-secondary cursor-pointer">Choose CSV / JSON file<input type="file" accept=".csv,.json,text/csv,application/json" class="hidden" @change="loadBulkFile" /></label></div><label class="block text-xs font-semibold">Format<select v-model="bulkFormat" class="input-admin mt-1"><option value="csv">CSV</option><option value="json">JSON</option></select></label><textarea v-model="importContent" class="min-h-48 w-full rounded-xl border p-3 font-mono text-xs" placeholder='CSV or JSON array / { "records": [...] }'></textarea><div class="grid gap-3 md:grid-cols-3"><input v-model="importSourceName" class="rounded-lg border p-2.5 text-sm" placeholder="Source name" /><input v-model="importSourceUrl" class="rounded-lg border p-2.5 text-sm" placeholder="Source URL" /><input v-model="importVersion" class="rounded-lg border p-2.5 text-sm" placeholder="Registry version v2026.1" /></div><p v-if="error" class="rounded-lg bg-red-50 p-3 text-xs text-red-800">{{ error }}</p><p v-if="importMessage" class="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">{{ importMessage }}</p></div><footer class="sticky bottom-0 flex justify-end gap-2 border-t bg-white p-4"><button class="btn-admin-secondary" @click="bulkModalOpen = false">Close</button><button class="btn-admin-primary" :disabled="importing || !importContent.trim()" @click="importCatalog">{{ importing ? 'Syncing…' : 'Import CSV / JSON + Sync' }}</button></footer></section></div>

      <!-- Four-tier registration + slide-over editor -->
      <DrugRegistrationWizardDrawer :open="registrationDrawerOpen" :mode="registrationMode" :editing-drug="editingDrug" :read-only="isNdaReviewer || !canEdit" @close="closeRegistrationDrawer" @saved="onRegistrationSaved" />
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
import CatalogLicensingQueue from '@/components/catalog/CatalogLicensingQueue.vue';
import DrugRegistrationWizardDrawer from '@/components/catalog/DrugRegistrationWizardDrawer.vue';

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
const bulkModalOpen = ref(false); const bulkFormat = ref('csv');
const registrationDrawerOpen = ref(false); const registrationMode = ref('create'); const editingDrug = ref(null);
const storedUser = JSON.parse(localStorage.getItem('user') || '{}'); const role = storedUser.role || 'student';
const canEdit = ['admin', 'super_admin'].includes(role);
const canReview = canEdit || role === 'pharmacist';
const canAdminLicense = canEdit; // Pharmacist Admin: admin + super_admin only
const isNdaReviewer = role === 'nda_reviewer'; // NDA Office Default Account read-only
const isStudent = role === 'student';
const canMutate = canEdit && !isNdaReviewer;
void isStudent; void canMutate;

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
    const body = format === 'csv' ? (response.data.content ?? '') : JSON.stringify(response.data.records ?? response.data, null, 2);
    const blob = new Blob([body], { type: format === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `uganda-national-drug-catalog.${format}`; link.click(); URL.revokeObjectURL(url);
  } catch (err) { error.value = err.response?.data?.message || 'Failed to export catalog'; }
};

const importCatalog = async () => {
  importing.value = true; importMessage.value = ''; error.value = null;
  try {
    const trimmed = importContent.value.trim(); const firstLine = trimmed.split('\n')[0] || ''; const autoCsv = firstLine.includes(',') && !trimmed.startsWith('[') && !trimmed.startsWith('{'); const isCsv = bulkFormat.value === 'csv' || autoCsv;
    let records; if (!isCsv) { const parsed = JSON.parse(trimmed); records = Array.isArray(parsed) ? parsed : (parsed.records ?? parsed.drugs ?? parsed.data ?? []); }
    const response = await api.post('/drug-catalog/import', { format: isCsv ? 'csv' : 'json', content: isCsv ? importContent.value : undefined, records: isCsv ? undefined : records, sourceName: importSourceName.value || 'Uganda National Drug Authority (NDA) Registry', sourceUrl: importSourceUrl.value, registryVersion: importVersion.value || 'v2026.1' });
    importMessage.value = `Imported ${response.data.imported} records (${response.data.created} created, ${response.data.updated} updated); rule version v2026.1.`;
    importContent.value = ''; await fetchDrugs(searchQuery.value); bulkModalOpen.value = false;
  } catch (err) { error.value = err.response?.data?.message || err.message || 'Failed to import CSV / JSON registry data'; }
  finally { importing.value = false; }
};
const loadBulkFile = async (event) => { const file = event.target.files?.[0]; if (!file) return; importContent.value = await file.text(); bulkFormat.value = file.name.toLowerCase().endsWith('.json') ? 'json' : 'csv'; };
function openRegistrationEditor(drug = null) { editingDrug.value = drug; registrationMode.value = drug ? 'edit' : 'create'; registrationDrawerOpen.value = true; }
function closeRegistrationDrawer() { registrationDrawerOpen.value = false; editingDrug.value = null; }
async function onRegistrationSaved() { registrationDrawerOpen.value = false; await fetchDrugs(searchQuery.value); }

const viewDetails = (drug) => { selectedDrug.value = drug; };

const markDiscontinued = async (drug) => {
  try {
    await api.post(`/drug-catalog/${drug.chemical_concept_id || drug.chemicalConcept?.id}/status`, { status: 'Discontinued' });
    await fetchDrugs(searchQuery.value);
  } catch (err) { error.value = err.response?.data?.message || err.message || 'Failed to update drug status'; }
};
</script>
