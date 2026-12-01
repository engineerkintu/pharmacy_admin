<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-3xl font-bold text-slate-900 mb-2">Users</h1>
        <p class="text-slate-600">Manage platform user accounts</p>
      </div>
    </div>

    <DataTable
      title="Registered Users"
      description="All user accounts across tenants"
      :columns="userColumns"
      :data="users"
      :pagination="pagination"
      :loading="isLoading"
      @page-change="onPageChange"
      #actions="{ row }">
      <div class="flex gap-2">
        <button @click="editUser(row)" class="text-slate-600 hover:text-admin-primary">
          Edit
        </button>
        <button @click="deactivateUser(row)" class="text-slate-600 hover:text-red-600">
          {{ row.isActive ? 'Deactivate' : 'Activate' }}
        </button>
      </div>
    </DataTable>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import DataTable from '@/components/common/DataTable.vue';
import { api } from '@/services/api';

const users = ref([]);
const isLoading = ref(false);
const pagination = ref({ page: 1, limit: 20, total: 0, totalPages: 0 });

const userColumns = [
  { key: 'firstName', label: 'First Name' },
  { key: 'lastName', label: 'Last Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'isActive', label: 'Status', component: 'BadgeStatus' },
];

onMounted(() => {
  fetchUsers();
});

async function fetchUsers() {
  isLoading.value = true;
  try {
    const response = await api.get('/users', {
      params: { page: pagination.value.page, limit: pagination.value.limit },
    });
    users.value = response.data.data.data;
    pagination.value = response.data.data.meta;
  } catch (err) {
    console.error('Failed to fetch users', err);
  } finally {
    isLoading.value = false;
  }
}

function onPageChange(page) {
  pagination.value.page = page;
  fetchUsers();
}

function editUser(row) {
  console.log('Edit user:', row);
}

function deactivateUser(row) {
  console.log('Deactivate user:', row);
}
</script>
