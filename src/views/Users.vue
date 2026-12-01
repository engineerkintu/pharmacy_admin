<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="mb-2 text-3xl font-bold text-slate-900">Users</h1>
        <p class="text-slate-600">Manage platform user accounts. Click a row to view details.</p>
      </div>
      <button
        v-if="canCreateUser"
        class="rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryHover"
        @click="openCreate"
      >
        Add User
      </button>
    </div>

    <div v-if="message" class="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ message }}</div>
    <div v-if="error" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</div>

    <DataTable
      title="Registered Users"
      description="All user accounts across tenants"
      :columns="userColumns"
      :data="users"
      :pagination="pagination"
      :loading="isLoading"
      row-clickable
      @page-change="onPageChange"
      @row-click="openUser"
    >
      <template #actions="{ row }">
        <div class="flex gap-2">
          <button @click.stop="openUser(row)" class="text-sm font-medium text-admin-primary hover:text-admin-primaryHover">View</button>
          <button v-if="canManageUsers" @click.stop="editUser(row)" class="text-sm text-slate-600 hover:text-admin-primary">Edit</button>
          <button @click.stop="toggleUserStatus(row)" class="text-sm text-slate-600 hover:text-red-600">{{ row.isActive ? 'Deactivate' : 'Activate' }}</button>
        </div>
      </template>
    </DataTable>

    <!-- Detail modal -->
    <div v-if="selectedUser" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" @click.self="selectedUser = null">
      <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true">
        <div class="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">User</p>
            <h2 class="text-2xl font-bold text-slate-900">{{ detail.firstName }} {{ detail.lastName }}</h2>
            <p class="text-sm text-slate-500">{{ detail.email }}</p>
          </div>
          <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" @click="selectedUser = null" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>
        <div v-if="detailLoading" class="px-6 py-10 text-center text-sm text-slate-500">Loading details...</div>
        <div v-else class="space-y-6 px-6 py-6">
          <dl class="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div><dt class="text-slate-500">Role</dt><dd class="font-medium text-slate-900">{{ detail.role || '—' }}</dd></div>
            <div><dt class="text-slate-500">Phone</dt><dd class="font-medium text-slate-900">{{ detail.phoneNumber || '—' }}</dd></div>
            <div><dt class="text-slate-500">Tenant ID</dt><dd class="font-medium text-slate-900 break-all">{{ detail.tenantId || '—' }}</dd></div>
            <div><dt class="text-slate-500">Active</dt><dd class="font-medium text-slate-900">{{ detail.isActive ? 'Yes' : 'No' }}</dd></div>
            <div><dt class="text-slate-500">Email verified</dt><dd class="font-medium text-slate-900">{{ detail.isEmailVerified ? 'Yes' : 'No' }}</dd></div>
            <div><dt class="text-slate-500">Last login</dt><dd class="font-medium text-slate-900">{{ formatDate(detail.lastLoginAt) }}</dd></div>
            <div><dt class="text-slate-500">Created</dt><dd class="font-medium text-slate-900">{{ formatDate(detail.createdAt) }}</dd></div>
            <div><dt class="text-slate-500">Updated</dt><dd class="font-medium text-slate-900">{{ formatDate(detail.updatedAt) }}</dd></div>
          </dl>
          <div v-if="canManageUsers" class="flex justify-end"><button class="rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryHover" @click="editUser(detail); selectedUser = null">Edit user</button></div>
        </div>
      </div>
    </div>

    <!-- Edit modal -->
    <div v-if="editingUser" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" @click.self="editingUser = null">
      <div class="w-full max-w-xl rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true">
        <div class="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 class="text-xl font-bold text-slate-900">Edit user</h2>
            <p class="text-sm text-slate-500">{{ editingUser.email }}</p>
          </div>
          <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" @click="editingUser = null" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        </div>
        <form class="space-y-4 px-6 py-6" @submit.prevent="saveEdit">
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="mb-1 block text-sm font-medium text-slate-700">First name</label><input v-model="editForm.firstName" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" required /></div>
            <div><label class="mb-1 block text-sm font-medium text-slate-700">Last name</label><input v-model="editForm.lastName" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" required /></div>
          </div>
          <div><label class="mb-1 block text-sm font-medium text-slate-700">Phone number</label><input v-model="editForm.phoneNumber" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" /></div>
          <label class="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" v-model="editForm.isActive" class="rounded border-slate-300" /> Active</label>
          <div v-if="editError" class="rounded-lg bg-red-50 p-3 text-sm text-red-700">{{ editError }}</div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="editingUser = null">Cancel</button>
            <button type="submit" class="rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryHover disabled:opacity-50" :disabled="editSaving">{{ editSaving ? 'Saving...' : 'Save changes' }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Create modal -->
    <div v-if="showCreate" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" @click.self="showCreate = false">
      <div class="w-full max-w-xl rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true">
        <div class="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <h2 class="text-xl font-bold text-slate-900">Add PharmExcel Global user</h2>
            <p class="text-sm text-slate-500">Only Super Admin and Accounts Manager can create platform users.</p>
          </div>
          <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600" @click="showCreate = false" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        </div>
        <form class="space-y-4 px-6 py-6" @submit.prevent="saveCreate">
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="mb-1 block text-sm font-medium text-slate-700">First name</label><input v-model="createForm.firstName" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" required /></div>
            <div><label class="mb-1 block text-sm font-medium text-slate-700">Last name</label><input v-model="createForm.lastName" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" required /></div>
          </div>
          <div><label class="mb-1 block text-sm font-medium text-slate-700">Email</label><input v-model="createForm.email" type="email" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" required /></div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div><label class="mb-1 block text-sm font-medium text-slate-700">Password</label><input v-model="createForm.password" type="password" minlength="8" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" required /></div>
            <div><label class="mb-1 block text-sm font-medium text-slate-700">Role</label>
              <select v-model="createForm.role" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20">
                <option value="super_admin">super_admin</option>
                <option value="admin">admin</option>
                <option value="accounts_manager">accounts_manager</option>
                <option value="finance_officer">finance_officer</option>
                <option value="nda_officer">nda_officer</option>
                <option value="pharmacist">pharmacist</option>
                <option value="instructor">instructor</option>
              </select>
            </div>
          </div>
          <div><label class="mb-1 block text-sm font-medium text-slate-700">Phone number (optional)</label><input v-model="createForm.phoneNumber" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-admin-primary focus:outline-none focus:ring-2 focus:ring-admin-primary/20" /></div>
          <div v-if="createError" class="rounded-lg bg-red-50 p-3 text-sm text-red-700">{{ createError }}</div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" @click="showCreate = false">Cancel</button>
            <button type="submit" class="rounded-lg bg-admin-primary px-4 py-2 text-sm font-medium text-white hover:bg-admin-primaryHover disabled:opacity-50" :disabled="createSaving">{{ createSaving ? 'Creating...' : 'Create user' }}</button>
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

const users = ref([]);
const isLoading = ref(false);
const pagination = ref({ page: 1, limit: 20, total: 0, totalPages: 0 });
const selectedUser = ref(null);
const detail = ref({});
const detailLoading = ref(false);
const editingUser = ref(null);
const editForm = ref({});
const editSaving = ref(false);
const editError = ref('');
const message = ref('');
const error = ref('');
const showCreate = ref(false);
const createSaving = ref(false);
const createError = ref('');
const createForm = ref({ email: '', firstName: '', lastName: '', password: '', role: 'admin', phoneNumber: '' });
const currentRole = JSON.parse(localStorage.getItem('user') || '{}').role;
const canCreateUser = ['super_admin', 'accounts_manager'].includes(currentRole);
const canManageUsers = canCreateUser;

const userColumns = [
  { key: 'firstName', label: 'First Name' },
  { key: 'lastName', label: 'Last Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'isActive', label: 'Status', component: 'BadgeStatus' },
];

onMounted(() => { fetchUsers(); });

async function fetchUsers() {
  isLoading.value = true; error.value = '';
  try {
    const response = await api.get('/users', { params: { page: pagination.value.page, limit: pagination.value.limit } });
    users.value = response.data.data.data;
    pagination.value = response.data.data.meta;
  } catch (err) { error.value = err.response?.data?.message || 'Failed to fetch users'; console.error(err); }
  finally { isLoading.value = false; }
}

function onPageChange(page) { pagination.value.page = page; fetchUsers(); }

async function openUser(row) {
  selectedUser.value = row; detail.value = row; detailLoading.value = true;
  try { const response = await api.get(`/users/${row.id}`); detail.value = response.data?.data || response.data || row; }
  catch { detail.value = row; }
  finally { detailLoading.value = false; }
}

function editUser(row) {
  if (!canManageUsers) return;
  editError.value = ''; message.value = '';
  editingUser.value = row;
  editForm.value = {
    firstName: row.firstName || '',
    lastName: row.lastName || '',
    phoneNumber: row.phoneNumber || '',
    isActive: !!row.isActive,
  };
}

async function saveEdit() {
  if (!editingUser.value) return;
  editSaving.value = true; editError.value = ''; message.value = '';
  try {
    await api.put(`/users/${editingUser.value.id}`, { ...editForm.value });
    message.value = 'User updated successfully.';
    editingUser.value = null;
    await fetchUsers();
  } catch (err) { editError.value = err.response?.data?.message || err.message || 'Failed to update user'; }
  finally { editSaving.value = false; }
}

async function toggleUserStatus(row) {
  try {
    if (row.isActive) {
      await api.delete(`/users/${row.id}/deactivate`);
      message.value = 'User deactivated successfully.';
    } else {
      await api.put(`/users/${row.id}`, { isActive: true });
      message.value = 'User activated successfully.';
    }
    await fetchUsers();
  } catch (err) { error.value = err.response?.data?.message || 'Failed to update user status'; }
}

function openCreate() {
  createError.value = ''; message.value = '';
  createForm.value = { email: '', firstName: '', lastName: '', password: '', role: 'admin', phoneNumber: '' };
  showCreate.value = true;
}

async function saveCreate() {
  createSaving.value = true; createError.value = ''; message.value = '';
  try {
    await api.post('/users', { ...createForm.value });
    message.value = 'User created successfully.';
    showCreate.value = false;
    await fetchUsers();
  } catch (err) {
    createError.value = err.response?.data?.message || err.message || 'Failed to create user';
  } finally { createSaving.value = false; }
}

function formatDate(v) { if (!v) return '—'; const d = new Date(v); return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString(); }
</script>
