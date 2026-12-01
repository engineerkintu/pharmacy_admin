<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="mb-2 text-3xl font-bold text-slate-900">Tenants</h1>
        <p class="text-slate-600">Manage multi-tenant organizations. Click a row to view details.</p>
      </div>
    </div>

    <div v-if="message" class="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ message }}</div>
    <div v-if="error" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</div>

    <DataTable
      title="Registered Tenants"
      description="Organizations using the PharmExcel platform"
      :columns="tenantColumns"
      :data="tenants"
      :pagination="pagination"
      :loading="isLoading"
      row-clickable
      @page-change="onPageChange"
      @row-click="openTenant"
    >
      <template #actions="{ row }">
        <div class="flex gap-2">
          <button @click.stop="openTenant(row)" class="text-sm font-medium text-admin-primary hover:text-admin-primaryHover">View</button>
          <button @click.stop="editTenant(row)" class="text-sm text-slate-600 hover:text-admin-primary">Edit</button>
          <button @click.stop="toggleTenantStatus(row)" class="text-sm text-slate-600 hover:text-red-600">{{ row.isActive ? 'Suspend' : 'Activate' }}</button>
        </div>
      </template>
    </DataTable>

    <!-- Detail modal -->
    <div v-if="selectedTenant" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" @click.self="selectedTenant = null">
      <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true">
        <div class="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Tenant</p>
            <h2 class="text-2xl font-bold text-slate-900">{{ selectedTenant.name }}</h2>
            <p class="text-sm text-slate-500">{{ selectedTenant.slug }}</p>
          </div>
          <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" @click="selectedTenant = null" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
        <div v-if="detailLoading" class="px-6 py-10 text-center text-sm text-slate-500">Loading details...</div>
        <div v-else class="space-y-6 px-6 py-6">
          <dl class="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div><dt class="text-slate-500">Contact email</dt><dd class="font-medium text-slate-900">{{ detail.contactEmail || '—' }}</dd></div>
            <div><dt class="text-slate-500">Contact phone</dt><dd class="font-medium text-slate-900">{{ detail.contactPhone || '—' }}</dd></div>
            <div><dt class="text-slate-500">Country</dt><dd class="font-medium text-slate-900">{{ detail.countryCode || '—' }}</dd></div>
            <div><dt class="text-slate-500">Status</dt><dd class="font-medium text-slate-900">{{ detail.status || '—' }}</dd></div>
            <div><dt class="text-slate-500">Verified</dt><dd class="font-medium text-slate-900">{{ detail.isVerified ? 'Yes' : 'No' }}</dd></div>
            <div><dt class="text-slate-500">Active</dt><dd class="font-medium text-slate-900">{{ detail.isActive ? 'Yes' : 'No' }}</dd></div>
            <div><dt class="text-slate-500">Registration #</dt><dd class="font-medium text-slate-900">{{ detail.registrationNumber || '—' }}</dd></div>
            <div><dt class="text-slate-500">Created</dt><dd class="font-medium text-slate-900">{{ formatDate(detail.createdAt) }}</dd></div>
            <div><dt class="text-slate-500">Verified at</dt><dd class="font-medium text-slate-900">{{ formatDate(detail.verifiedAt) }}</dd></div>
          </dl>
          <div v-if="detail.address" class="rounded-xl bg-slate-50 p-4 text-sm"><dt class="text-slate-500">Address</dt><dd class="mt-1 font-medium text-slate-900">{{ detail.address }}</dd></div>
          <div class="flex justify-end"><button class="rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryHover" @click="editTenant(detail); selectedTenant = null">Edit tenant</button></div>
        </div>
      </div>
    </div>

    <!-- Edit modal -->
    <div v-if="editingTenant" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" @click.self="editingTenant = null">
      <div class="w-full max-w-xl rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true">
        <div class="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 class="text-xl font-bold text-slate-900">Edit tenant</h2>
            <p class="text-sm text-slate-500">{{ editingTenant.slug }}</p>
          </div>
          <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" @click="editingTenant = null" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        </div>
        <form class="space-y-4 px-6 py-6" @submit.prevent="saveEdit">
          <div><label class="mb-1 block text-sm font-medium text-slate-700">Name</label><input v-model="editForm.name" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" required /></div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="mb-1 block text-sm font-medium text-slate-700">Contact email</label><input v-model="editForm.contactEmail" type="email" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" /></div>
            <div><label class="mb-1 block text-sm font-medium text-slate-700">Contact phone</label><input v-model="editForm.contactPhone" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" /></div>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="mb-1 block text-sm font-medium text-slate-700">Registration #</label><input v-model="editForm.registrationNumber" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" /></div>
            <div><label class="mb-1 block text-sm font-medium text-slate-700">Status</label>
              <select v-model="editForm.status" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20">
                <option value="active">active</option><option value="suspended">suspended</option><option value="inactive">inactive</option><option value="pending_verification">pending_verification</option>
              </select>
            </div>
          </div>
          <div><label class="mb-1 block text-sm font-medium text-slate-700">Address</label><textarea v-model="editForm.address" rows="2" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20"></textarea></div>
          <label class="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" v-model="editForm.isActive" class="rounded border-slate-300" /> Active</label>
          <div v-if="editError" class="rounded-lg bg-red-50 p-3 text-sm text-red-700">{{ editError }}</div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="editingTenant = null">Cancel</button>
            <button type="submit" class="rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryHover disabled:opacity-50" :disabled="editSaving">{{ editSaving ? 'Saving...' : 'Save changes' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import DataTable from '@/components/common/DataTable.vue';
import { api } from '@/services/api';

const tenants = ref([]);
const isLoading = ref(false);
const pagination = ref({ page: 1, limit: 20, total: 0, totalPages: 0 });
const selectedTenant = ref(null);
const detail = ref({});
const detailLoading = ref(false);
const editingTenant = ref(null);
const editForm = ref({});
const editSaving = ref(false);
const editError = ref('');
const message = ref('');
const error = ref('');

const tenantColumns = [
  { key: 'name', label: 'Name' },
  { key: 'slug', label: 'Slug' },
  { key: 'contactEmail', label: 'Contact Email' },
  { key: 'countryCode', label: 'Country' },
  { key: 'status', label: 'Status', component: 'BadgeStatus' },
  { key: 'isVerified', label: 'Verified', component: 'BadgeStatus' },
];

onMounted(() => { fetchTenants(); });

async function fetchTenants() {
  isLoading.value = true; error.value = '';
  try {
    const response = await api.get('/tenants', { params: { page: pagination.value.page, limit: pagination.value.limit } });
    tenants.value = response.data.data.data;
    pagination.value = response.data.data.meta;
  } catch (err) { error.value = err.response?.data?.message || 'Failed to fetch tenants'; console.error(err); }
  finally { isLoading.value = false; }
}

function onPageChange(page) { pagination.value.page = page; fetchTenants(); }

async function openTenant(row) {
  selectedTenant.value = row; detail.value = row; detailLoading.value = true;
  try { const response = await api.get(`/tenants/${row.id}`); detail.value = response.data?.data || response.data || row; }
  catch { detail.value = row; }
  finally { detailLoading.value = false; }
}

function editTenant(row) {
  editError.value = ''; message.value = '';
  editingTenant.value = row;
  editForm.value = {
    name: row.name || '',
    contactEmail: row.contactEmail || '',
    contactPhone: row.contactPhone || '',
    registrationNumber: row.registrationNumber || '',
    address: row.address || '',
    status: row.status || 'active',
    isActive: !!row.isActive,
  };
}

async function saveEdit() {
  if (!editingTenant.value) return;
  editSaving.value = true; editError.value = ''; message.value = '';
  try {
    await api.put(`/tenants/${editingTenant.value.id}`, { ...editForm.value });
    message.value = 'Tenant updated successfully.';
    editingTenant.value = null;
    await fetchTenants();
  } catch (err) { editError.value = err.response?.data?.message || err.message || 'Failed to update tenant'; }
  finally { editSaving.value = false; }
}

function formatDate(v) { if (!v) return '—'; const d = new Date(v); return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString(); }
async function toggleTenantStatus(row) {
  try {
    const action = row.isActive ? 'suspend' : 'activate';
    await api.put(`/tenants/${row.id}/${action}`);
    message.value = `Tenant ${action}d successfully.`;
    await fetchTenants();
  } catch (err) { error.value = err.response?.data?.message || `Failed to ${row.isActive ? 'suspend' : 'activate'} tenant`; }
}
</script>
