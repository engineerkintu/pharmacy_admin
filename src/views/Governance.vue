<template>
  <section class="max-w-7xl mx-auto space-y-6">
    <header><h1 class="text-3xl font-bold text-slate-900">Clinical & catalogue governance</h1><p class="text-slate-600 mt-1">Back-office controls for pharmacist approval, packaging media licensing, and shortage/recall curation.</p></header>
    <div v-if="message" class="p-3 rounded-lg bg-green-100 text-green-800">{{ message }}</div>
    <div v-if="error" class="p-3 rounded-lg bg-red-100 text-red-800">{{ error }}</div>
    <div class="grid lg:grid-cols-2 gap-6">
      <form class="bg-white rounded-xl border border-slate-200 p-6 space-y-4" @submit.prevent="saveShortage">
        <h2 class="text-xl font-bold">Curate shortage or recall</h2>
        <input v-model="shortage.catalogItemId" required placeholder="Drug/catalog item ID" class="input" />
        <select v-model="shortage.status" class="input">
          <option value="shortage">Shortage</option>
          <option value="recalled">Recall</option>
          <option value="available">Available</option>
        </select>
        <textarea v-model="shortage.notes" required placeholder="Operational note and source" class="input min-h-24" />
        <button class="btn-primary" :disabled="loading">Publish curated status</button>
      </form>
      <form class="bg-white rounded-xl border border-slate-200 p-6 space-y-4" @submit.prevent="licenseMedia">
        <h2 class="text-xl font-bold">License packaging media</h2>
        <input v-model="media.mediaId" required placeholder="Uploaded photo/video ID" class="input" />
        <input v-model="media.licenseReference" required placeholder="Licence/reference number" class="input" />
        <input v-model="media.expiresAt" type="date" class="input" />
        <textarea v-model="media.notes" placeholder="Licence scope or restriction" class="input min-h-24" />
        <button class="btn-primary" :disabled="loading">Approve and license media</button>
      </form>
    </div>
    <div class="bg-white rounded-xl border border-slate-200 p-6">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-bold">Current governance state</h2>
        <button class="btn-secondary" @click="load">Refresh</button>
      </div>
      <pre class="bg-slate-950 text-slate-100 rounded-lg p-4 overflow-auto text-xs">{{ JSON.stringify(catalog, null, 2) }}</pre>
    </div>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { api } from '@/services/api';
import { useToast } from '@/composables/useToast';
const { toast } = useToast();
const catalog = ref({ clinicalRules: [], licensedMedia: [], shortages: [] }); const loading = ref(false); const message = ref(''); const error = ref('');
const shortage = ref({ catalogItemId: '', status: 'shortage', notes: '' }); const media = ref({ mediaId: '', licenseReference: '', expiresAt: '', notes: '' });
const load = async () => { try { catalog.value = (await api.get('/governance/catalog')).data; } catch (err) { error.value = err.response?.data?.message || 'Unable to load governance state'; } };
const saveShortage = async () => { loading.value = true; error.value = ''; message.value = ''; try { await api.post('/governance/catalog/shortages', shortage.value); message.value = 'Catalogue status curated.'; toast('Catalogue status curated.'); shortage.value = { catalogItemId: '', status: 'shortage', notes: '' }; await load(); } catch (err) { error.value = err.response?.data?.message || 'Unable to curate status'; toast(error.value, 'error'); } finally { loading.value = false; } };
const licenseMedia = async () => { loading.value = true; error.value = ''; message.value = ''; try { await api.post(`/drug-catalog/packaging/${media.value.mediaId}/license`, { reference: media.value.licenseReference, sourceAttribution: media.value.notes }); message.value = 'Packaging media licensed.'; toast('Packaging media licensed.'); media.value = { mediaId: '', licenseReference: '', expiresAt: '', notes: '' }; await load(); } catch (err) { error.value = err.response?.data?.message || 'Unable to license media'; toast(error.value, 'error'); } finally { loading.value = false; } };
onMounted(load);
</script>

<style scoped>
.input { @apply w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20; }
.btn-primary { @apply rounded-lg bg-admin-primary px-4 py-2 font-semibold text-white disabled:opacity-50; }
.btn-secondary { @apply rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700; }
</style>
