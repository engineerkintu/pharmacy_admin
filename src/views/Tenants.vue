<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-slate-900 mb-2">Tenants</h1>
        <p class="text-slate-600">Manage multi-tenant organizations</p>
      </div>
    </div>

    <DataTable
      title="Registered Tenants"
      description="Organizations using the PharmExcel platform"
      :columns="tenantColumns"
      :data="tenants"
      :pagination="pagination"
      :loading="isLoading"
      @page-change="onPageChange"
      #actions="{ row }">
      <div class="flex gap-2">
        <button
          @click="editTenant(row)"
          class="text-slate-600 hover:text-admin-primary"
        >
          Edit
        </button>
        <button
          @click="toggleTenantStatus(row)"
          class="text-slate-600 hover:text-red-600"
        >
          {{ row.isActive ? 'Suspend' : 'Activate' }}
        </button>
      </div>
    </DataTable>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import DataTable from '@/components/common/DataTable.vue';
import { api } from '@/services/api';

const tenants = ref([]);
const isLoading = ref(false);
const pagination = ref({ page: 1, limit: 20, total: 0, totalPages: 0 });

const tenantColumns = [
  { key: 'name', label: 'Name' },
  { key: 'slug', label: 'Slug' },
  { key: 'contactEmail', label: 'Contact Email' },
  { key: 'countryCode', label: 'Country' },
  { key: 'status', label: 'Status', component: 'BadgeStatus' },
  { key: 'isVerified', label: 'Verified', component: 'BadgeStatus' },
];

onMounted(() => {
  fetchTenants();
});

async function fetchTenants() {
  isLoading.value = true;
  try {
    const response = await api.get('/tenants', {
      params: { page: pagination.value.page, limit: pagination.value.limit },
    });
    tenants.value = response.data.data.data;
    pagination.value = response.data.data.meta;
  } catch (err) {
    console.error('Failed to fetch tenants', err);
  } finally {
    isLoading.value = false;
  }
}

function onPageChange(page) {
  pagination.value.page = page;
  fetchTenants();
}

function editTenant(row) {
  console.log('Edit tenant:', row);
}

function toggleTenantStatus(row) {
  console.log('Toggle status:', row);
}
</script>
