<template>
  <section class="min-h-screen bg-gray-50">
    <div class="max-w-7xl mx-auto py-8">
      <header class="mb-6">
        <h1 class="text-3xl font-bold text-gray-900">National Drug Catalog</h1>
        <p class="text-gray-600">Operations Portal - Drug Registry Management</p>
      </header>

      <div class="mb-6">
        <div class="relative">
          <svg class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 21l-5.3-5.3a-1.1-1.1 0 0 0-1.6-.8l-2.8 2.8a1.1 1.1 0 0 0 0 1.6l2.8 2.8a1.1 1.1 0 0 0 1.6-.8zM2 4c0-1.1.9-2 2-2h12c1.1 0 2 .9 2 2v2c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V4zm0 6c0-.55.45-1 1-1h10.55c.55 0 1 .45 1 1v12c0 .55-.45 1-1 1H4.71l-.88 1.41a1.5 1.5 0 0 1-1.1 0L2 10c0-.55.45-1 1-1z"/>
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search drugs by generic name, brand name..."
            class="pl-36 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent w-full"
            @input="onSearchInput"
          />
          <button
            v-if="searchQuery"
            @click="clearSearch"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.7 13.3a.9.9 0 0 0-.1-1.3L12 10.6a8 8 0 1 0 1.6 1.6l-5.4 5.3a.9.9 0 0 0-.1.2zM8.9 5.9a1.5 1.5 0 1 1 2.1 2.2L6.3 9.6a1.5 1.5 0 0 1-2.1-2.2zM5.2 12l5.7 3.6L18 9l-5.5-3.3zM2 20l5.5 3.3L15 13l-5.6-3.5z"/>
            </svg>
          </button>
        </div>
      </div>

      <div v-if="error" class="mb-4 p-3 rounded-lg bg-red-100 text-red-800"><p class="text-sm">{{ error }}</p></div>

      <div class="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-for="drug in filteredDrugs" :key="drug.id" class="bg-white rounded-lg shadow-sm border border-gray-200 hover:border-primary-500 transition-colors">
          <div class="p-4">
            <h3 class="font-medium text-gray-900 line-clamp-2">{{ drug.brand_name || drug.generic_name }}</h3>
            <p class="text-sm text-gray-500 line-clamp-2 mt-1">{{ drug.therapeutic_class || 'Not classified' }}</p>
            <div class="mt-3 flex flex-wrap gap-2">
              <span
                v-if="drug.market_status === 'Active'"
                class="px-2 py-1 text-xs rounded bg-green-100 text-green-800"
              >Active</span>
              <span
                v-else-if="drug.market_status === 'Discontinued'"
                class="px-2 py-1 text-xs rounded bg-red-100 text-red-800"
              >Discontinued</span>
              <span
                v-else-if="drug.market_status === 'Recalled'"
                class="px-2 py-1 text-xs rounded bg-orange-100 text-orange-800"
              >Recalled</span>
              <span
                v-else-if="drug.market_status === 'On National Shortage'"
                class="px-2 py-1 text-xs rounded bg-yellow-100 text-yellow-800"
              >Shortage</span>
            </div>
          </div>
          <div class="p-4 border-t border-gray-100">
            <button
              class="w-full px-4 py-2 text-sm text-primary-600 hover:text-primary-700"
              @click="viewDetails(drug)"
            >View Details</button>
            <button
              class="w-full px-4 py-2 text-sm text-red-600 hover:text-red-700 mt-2"
              @click="markDiscontinued(drug)"
              v-if="drug.is_active && canReview"
            >Mark as Discontinued</button>
          </div>
        </div>
      </div>

      <div v-if="filteredDrugs.length === 0" class="mt-8 text-center text-gray-500">
        No drugs found matching "{{ searchQuery }}"
      </div>

      <section class="mt-10 p-5 rounded-xl bg-blue-50 border border-blue-200">
        <h2 class="font-semibold text-blue-900">Catalog source notice</h2>
        <p class="text-sm text-blue-800 mt-2">{{ sourceNotice }}</p>
        <div class="flex flex-wrap gap-2 mt-4">
          <button class="px-3 py-2 rounded-lg bg-white border border-blue-300 text-blue-800" @click="downloadCatalog('json')">Export JSON</button>
          <button class="px-3 py-2 rounded-lg bg-white border border-blue-300 text-blue-800" @click="downloadCatalog('csv')">Export CSV</button>
        </div>
      </section>

      <section v-if="canEdit" class="mt-6 p-5 rounded-xl bg-white border border-gray-200">
        <h2 class="font-semibold text-gray-900">NDA registry import</h2>
        <p class="text-sm text-gray-500 mt-1">Paste an official JSON array or CSV export. Include the registry name, URL, retrieval date, and version for auditability.</p>
        <textarea v-model="importContent" class="mt-3 w-full min-h-32 border rounded-lg p-3 font-mono text-xs" placeholder='[{"generic_name":"Amoxicillin","brand_name":"Amoxil"}]'></textarea>
        <div class="grid md:grid-cols-3 gap-3 mt-3"><input v-model="importSourceName" class="border rounded-lg p-2" placeholder="Source name" /><input v-model="importSourceUrl" class="border rounded-lg p-2" placeholder="Source URL" /><input v-model="importVersion" class="border rounded-lg p-2" placeholder="Registry version" /></div>
        <button class="mt-3 px-4 py-2 rounded-lg bg-primary-600 text-white" :disabled="importing" @click="importCatalog">{{ importing ? 'Importing…' : 'Import registry data' }}</button>
        <p v-if="importMessage" class="mt-2 text-sm text-emerald-700">{{ importMessage }}</p>
      </section>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';
import { api } from '@/services/api';

const searchQuery = ref('');
const error = ref(null);
const drugs = ref([]);
const loading = ref(false);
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
  return drugs.value.filter(drug =>
    (drug.generic_name || drug.chemicalConcept?.generic_name || '').toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    (drug.brand_name || '').toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const onSearchInput = async (e) => {
  const query = e.target?.value || searchQuery.value;
  if (!query.trim()) {
    clearSearch();
    return;
  }
  loading.value = true;
  error.value = null;
  try {
    const response = await api.get('/drug-concept/manufactured', { params: { search: query } });
    drugs.value = response.data?.data?.data || response.data?.data || [];
  } catch (err) {
    error.value = err.message || 'Failed to load drugs';
    drugs.value = [];
  } finally {
    loading.value = false;
  }
};

const clearSearch = () => {
  searchQuery.value = '';
  drugs.value = [];
};

const downloadCatalog = async (format) => {
  try {
    const response = await api.get(`/drug-catalog/export?format=${format}`);
    const body = format === 'csv' ? response.data.content : JSON.stringify(response.data, null, 2);
    const blob = new Blob([body], { type: format === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `uganda-national-drug-catalog.${format}`; link.click(); URL.revokeObjectURL(url);
  } catch (err) { error.value = err.response?.data?.message || 'Failed to export catalog'; }
};

const importCatalog = async () => {
  importing.value = true; importMessage.value = ''; error.value = '';
  try {
    const isCsv = importContent.value.trim().split('\n')[0].includes(',') && !importContent.value.trim().startsWith('[');
    const response = await api.post('/drug-catalog/import', { format: isCsv ? 'csv' : 'json', content: isCsv ? importContent.value : undefined, records: isCsv ? undefined : JSON.parse(importContent.value), sourceName: importSourceName.value, sourceUrl: importSourceUrl.value, registryVersion: importVersion.value });
    importMessage.value = `Imported ${response.data.imported} records (${response.data.created} created, ${response.data.updated} updated).`; importContent.value = ''; await onSearchInput({ target: { value: searchQuery.value } });
  } catch (err) { error.value = err.response?.data?.message || 'Failed to import registry data'; } finally { importing.value = false; }
};

const viewDetails = (drug) => {
  console.log('View details:', drug);
};

const markDiscontinued = async (drug) => {
  try {
    await api.post(`/drug-catalog/${drug.chemical_concept_id || drug.chemicalConcept?.id}/status`, { status: 'Discontinued' });
    const query = searchQuery.value || '';
    await onSearchInput({ target: { value: query } });
  } catch (err) {
    error.value = err.message || 'Failed to update drug status';
  }
};
</script>
