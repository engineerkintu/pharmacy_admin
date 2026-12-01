<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-slate-900 mb-2">Audit Log</h1>
        <p class="text-slate-600">Compliance audit trail per Uganda DPA 2021</p>
      </div>
    </div>

    <DataTable
      title="Audit Events"
      description="System actions and user activity log"
      :columns="auditColumns"
      :data="logs"
      :pagination="pagination"
      :loading="isLoading"
      @page-change="onPageChange"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import DataTable from '@/components/common/DataTable.vue';
import { api } from '@/services/api';

const logs = ref([]);
const isLoading = ref(false);
const pagination = ref({ page: 1, limit: 50, total: 0, totalPages: 0 });

const auditColumns = [
  { key: 'action', label: 'Action' },
  { key: 'entityType', label: 'Entity Type' },
  { key: 'entityId', label: 'Entity ID' },
  { key: 'ipAddress', label: 'IP Address' },
  { key: 'createdAt', label: 'Timestamp' },
];

onMounted(() => {
  fetchLogs();
});

async function fetchLogs() {
  isLoading.value = true;
  try {
    const response = await api.get('/audit/logs', {
      params: { page: pagination.value.page, limit: pagination.value.limit },
    });
    logs.value = response.data.data.data;
    pagination.value = response.data.data.meta;
  } catch (err) {
    console.error('Failed to fetch audit logs', err);
  } finally {
    isLoading.value = false;
  }
}

function onPageChange(page) {
  pagination.value.page = page;
  fetchLogs();
}
</script>
