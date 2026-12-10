<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-xs font-semibold uppercase tracking-wider text-admin-primary">Uganda DPA 2021 · Institution lifecycle</p>
        <h1 class="mt-1 text-2xl font-bold text-slate-900">Institutions</h1>
        <p class="mt-1 max-w-2xl text-sm text-slate-600">
          Review institutional tenancy, retention status, and academic data export evidence.
          Open an institution to download its Uganda DPA 2021 academic records package.
        </p>
      </div>
      <button type="button" class="btn-admin-secondary" :disabled="isLoading" @click="fetchInstitutions">
        {{ isLoading ? 'Refreshing…' : 'Refresh' }}
      </button>
    </header>

    <div v-if="error" role="alert" class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      {{ error }}
    </div>

    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div v-if="isLoading" class="space-y-2 p-5">
        <div v-for="item in 4" :key="item" class="h-12 animate-pulse rounded-lg bg-slate-100" />
      </div>
      <div v-else-if="!institutions.length" class="px-5 py-12 text-center text-sm text-slate-500">
        No institutions found.
      </div>
      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200 text-sm">
          <thead class="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th class="px-5 py-3 font-semibold">Institution</th>
              <th class="px-5 py-3 font-semibold">Subdomain</th>
              <th class="px-5 py-3 font-semibold">Status</th>
              <th class="px-5 py-3 font-semibold">Seats</th>
              <th class="px-5 py-3 font-semibold">Subscription ends</th>
              <th class="px-5 py-3 font-semibold">Data archive</th>
              <th class="px-5 py-3" />
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="institution in institutions"
              :key="institution.id"
              class="cursor-pointer transition hover:bg-teal-50/50"
              @click="openInstitution(institution)"
            >
              <td class="px-5 py-4">
                <p class="font-semibold text-slate-900">{{ institution.name }}</p>
                <p class="mt-0.5 text-xs text-slate-500">{{ institution.id }}</p>
              </td>
              <td class="px-5 py-4 font-mono text-xs text-slate-600">{{ institution.subdomain }}.pharmexcel.global</td>
              <td class="px-5 py-4">
                <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize" :class="statusClass(institution.status)">
                  {{ institution.status }}
                </span>
              </td>
              <td class="px-5 py-4 text-slate-700">
                {{ institution.current_user_count ?? institution.currentUserCount ?? 0 }} / {{ institution.max_users ?? institution.maxUsers ?? '—' }}
              </td>
              <td class="px-5 py-4 text-slate-700">{{ formatDate(institution.subscription_ends_at ?? institution.subscriptionEndsAt) }}</td>
              <td class="px-5 py-4 text-slate-700">{{ formatDate(institution.data_archive_at ?? institution.dataArchiveAt) }}</td>
              <td class="px-5 py-4 text-right">
                <button type="button" class="text-xs font-semibold text-teal-700 hover:text-teal-900" @click.stop="openInstitution(institution)">
                  Open lifecycle
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="pagination.totalPages > 1" class="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
        <span>Page {{ pagination.page }} of {{ pagination.totalPages }} · {{ pagination.total }} institutions</span>
        <div class="flex gap-2">
          <button type="button" class="admin-icon-button" :disabled="pagination.page <= 1" @click="changePage(pagination.page - 1)">Previous</button>
          <button type="button" class="admin-icon-button" :disabled="pagination.page >= pagination.totalPages" @click="changePage(pagination.page + 1)">Next</button>
        </div>
      </div>
    </section>

    <!-- Institution lifecycle drawer -->
    <div v-if="selected" class="fixed inset-0 z-50 flex justify-end bg-slate-900/50" @click.self="closeDrawer">
      <aside class="flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-slate-50 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="institution-drawer-title">
        <header class="sticky top-0 z-10 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-admin-primary">Institution lifecycle</p>
              <h2 id="institution-drawer-title" class="mt-1 text-xl font-bold text-slate-900">{{ selected.name }}</h2>
              <p class="mt-0.5 font-mono text-xs text-slate-500">{{ selected.subdomain }}.pharmexcel.global</p>
            </div>
            <button type="button" class="admin-icon-button" aria-label="Close institution lifecycle" @click="closeDrawer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </header>

        <div class="space-y-5 p-5 sm:p-6">
          <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-slate-900">Tenancy and retention</h3>
              <span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize" :class="statusClass(selected.status)">{{ selected.status }}</span>
            </div>
            <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt class="text-xs text-slate-500">Seats occupied</dt><dd class="mt-0.5 font-medium text-slate-900">{{ selected.current_user_count ?? selected.currentUserCount ?? 0 }} / {{ selected.max_users ?? selected.maxUsers ?? '—' }}</dd></div>
              <div><dt class="text-xs text-slate-500">Subscription ends</dt><dd class="mt-0.5 font-medium text-slate-900">{{ formatDate(selected.subscription_ends_at ?? selected.subscriptionEndsAt) }}</dd></div>
              <div><dt class="text-xs text-slate-500">Data archive date</dt><dd class="mt-0.5 font-medium text-slate-900">{{ formatDate(selected.data_archive_at ?? selected.dataArchiveAt) }}</dd></div>
              <div><dt class="text-xs text-slate-500">Data archived</dt><dd class="mt-0.5 font-medium text-slate-900">{{ selected.is_data_archived ?? selected.isDataArchived ? 'Yes' : 'No' }}</dd></div>
            </dl>
            <div class="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
              <strong>Retention rule:</strong> academic records remain available for six months after
              subscription expiry, then are archived and eligible for deletion unless renewed or
              legally retained. Export the institution’s records before the archive window closes.
            </div>
            <div class="mt-4 flex flex-wrap gap-2">
              <button v-if="canExport" type="button" class="btn-admin-primary" :disabled="downloading" @click="downloadExport">
                {{ downloading ? 'Preparing export…' : 'Download Uganda DPA export' }}
              </button>
              <p v-else class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                Only a super administrator can download the institution export. Institution
                administrators download their own records from the institution workspace.
              </p>
              <button v-if="isSuperAdmin && !(selected.is_data_archived ?? selected.isDataArchived)" type="button" class="btn-admin-secondary" :disabled="archiving" @click="archiveInstitution">
                {{ archiving ? 'Archiving…' : 'Archive data' }}
              </button>
              <button v-if="isSuperAdmin && (selected.is_data_archived ?? selected.isDataArchived)" type="button" class="btn-admin-secondary" :disabled="archiving" @click="restoreInstitution">
                {{ archiving ? 'Restoring…' : 'Restore data' }}
              </button>
            </div>
          </section>

          <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 class="text-sm font-bold text-slate-900">Export package contents</h3>
            <div class="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-emerald-700">Included</p>
                <ul class="mt-2 space-y-1.5 text-sm text-slate-700">
                  <li v-for="item in includedRecords" :key="item" class="flex gap-2"><span class="text-emerald-600">✓</span><span>{{ item }}</span></li>
                </ul>
              </div>
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-rose-700">Excluded platform IP</p>
                <ul class="mt-2 space-y-1.5 text-sm text-slate-700">
                  <li v-for="item in excludedRecords" :key="item" class="flex gap-2"><span class="text-rose-600">×</span><span>{{ item }}</span></li>
                </ul>
              </div>
            </div>
          </section>

          <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Immutable export history</h3>
                <p class="mt-0.5 text-xs text-slate-500">Every export records the requesting user, record counts, checksum, and timestamp.</p>
              </div>
              <button type="button" class="text-xs font-semibold text-teal-700 hover:text-teal-900" :disabled="historyLoading" @click="loadHistory">
                {{ historyLoading ? 'Loading…' : 'Refresh' }}
              </button>
            </div>

            <p v-if="historyError" class="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">{{ historyError }}</p>
            <div v-else-if="historyLoading" class="mt-3 space-y-2">
              <div v-for="item in 3" :key="item" class="h-10 animate-pulse rounded-lg bg-slate-100" />
            </div>
            <div v-else-if="history.length" class="mt-3 divide-y divide-slate-100">
              <div v-for="entry in history" :key="entry.id" class="py-3 text-xs">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <p class="font-semibold text-slate-800">{{ entry.packageFileName }}</p>
                  <span class="text-slate-500">{{ formatDate(entry.createdAt) }}</span>
                </div>
                <p class="mt-1 text-slate-600">{{ recordSummary(entry.recordCounts) }}</p>
                <p class="mt-1 break-all font-mono text-[11px] text-slate-500">SHA-256 {{ entry.checksum }}</p>
                <p class="mt-0.5 text-slate-500">Exported by user {{ entry.exportedByUserId }}</p>
              </div>
            </div>
            <p v-else class="mt-3 text-xs text-slate-500">No export has been generated for this institution yet.</p>
          </section>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import {
  api,
  downloadInstitutionDataExport,
  getInstitutionDataExportHistory,
} from '@/services/api';
import { useToast } from '@/composables/useToast';

const authStore = useAuthStore();
const { toast } = useToast();
const isSuperAdmin = computed(() => authStore.user?.role === 'super_admin');
const canExport = computed(() => isSuperAdmin.value);

const institutions = ref([]);
const isLoading = ref(false);
const error = ref('');
const selected = ref(null);
const downloading = ref(false);
const archiving = ref(false);
const history = ref([]);
const historyLoading = ref(false);
const historyError = ref('');
const pagination = ref({ page: 1, limit: 20, total: 0, totalPages: 1 });

const includedRecords = [
  'Student and instructor roster (name, registration number, class, semester, academic year)',
  'Exercises and practicals results / scorecards',
  'Tests and exams results',
  'Class and enrollment metadata needed to interpret results',
  'Timestamped Uganda DPA 2021 export certificate with SHA-256 checksum',
];

const excludedRecords = [
  '500-drug NDA catalogue and media assets',
  'Simulation engine logic and scenario blueprints',
  'Other institutions’ records and platform staff data',
];

function statusClass(status) {
  const value = String(status || '').toLowerCase();
  if (value === 'active') return 'bg-emerald-100 text-emerald-800';
  if (value === 'trial') return 'bg-sky-100 text-sky-800';
  if (value === 'expired' || value === 'suspended') return 'bg-amber-100 text-amber-800';
  if (value === 'archived') return 'bg-rose-100 text-rose-800';
  return 'bg-slate-100 text-slate-700';
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function recordSummary(counts) {
  if (!counts) return 'Record counts unavailable';
  const parts = [
    counts.students != null ? `${counts.students} students` : null,
    counts.instructors != null ? `${counts.instructors} instructors` : null,
    counts.exerciseResults != null ? `${counts.exerciseResults} practical results` : null,
    counts.testExamResults != null ? `${counts.testExamResults} test/exam results` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'No records in this export';
}

function filenameFromDisposition(disposition) {
  if (!disposition) return null;
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

async function fetchInstitutions() {
  isLoading.value = true;
  error.value = '';
  try {
    const response = await api.get('/institutions', {
      params: { page: pagination.value.page, limit: pagination.value.limit },
    });
    const payload = response.data?.data ?? response.data;
    institutions.value = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : [];
    if (payload?.meta) pagination.value = { ...pagination.value, ...payload.meta };
  } catch (requestError) {
    error.value =
      requestError?.response?.data?.error?.message ||
      requestError?.response?.data?.message ||
      'Institutions could not be loaded.';
  } finally {
    isLoading.value = false;
  }
}

function changePage(page) {
  pagination.value.page = page;
  void fetchInstitutions();
}

function openInstitution(institution) {
  selected.value = institution;
  history.value = [];
  historyError.value = '';
  if (canExport.value) {
    void loadHistory();
  } else {
    historyError.value = 'Export history is visible to super administrators only.';
  }
}

function closeDrawer() {
  selected.value = null;
  history.value = [];
  historyError.value = '';
}

async function loadHistory() {
  if (!selected.value || !canExport.value) return;
  historyLoading.value = true;
  historyError.value = '';
  try {
    const response = await getInstitutionDataExportHistory(selected.value.id);
    const payload = response.data?.data ?? response.data;
    history.value = Array.isArray(payload) ? payload : [];
  } catch (requestError) {
    historyError.value =
      requestError?.response?.data?.error?.message ||
      requestError?.response?.data?.message ||
      'Export history could not be loaded.';
  } finally {
    historyLoading.value = false;
  }
}

async function downloadExport() {
  if (!selected.value || !canExport.value) return;
  downloading.value = true;
  try {
    const response = await downloadInstitutionDataExport(selected.value.id);
    const disposition = response.headers?.['content-disposition'];
    const fileName =
      filenameFromDisposition(disposition) ||
      `pharmexcel_uganda_dpa_2021_export_${Date.now()}.zip`;
    const blob = new Blob([response.data], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Uganda DPA 2021 institution export downloaded.');
    await loadHistory();
  } catch (requestError) {
    error.value =
      requestError?.response?.data?.error?.message ||
      requestError?.response?.data?.message ||
      'The data export could not be generated.';
    toast(error.value, 'error');
  } finally {
    downloading.value = false;
  }
}

async function archiveInstitution() {
  if (!selected.value) return;
  archiving.value = true;
  try {
    await api.post(`/institutions/${selected.value.id}/archive`);
    selected.value = { ...selected.value, is_data_archived: true, isDataArchived: true };
    toast('Institution archived. Six-month retention window continues.');
    await fetchInstitutions();
  } catch (requestError) {
    error.value =
      requestError?.response?.data?.error?.message ||
      requestError?.response?.data?.message ||
      'The institution could not be archived.';
    toast(error.value, 'error');
  } finally {
    archiving.value = false;
  }
}

async function restoreInstitution() {
  if (!selected.value) return;
  archiving.value = true;
  try {
    await api.post(`/institutions/${selected.value.id}/restore`);
    selected.value = { ...selected.value, is_data_archived: false, isDataArchived: false };
    toast('Institution data restored from the archive.');
    await fetchInstitutions();
  } catch (requestError) {
    error.value =
      requestError?.response?.data?.error?.message ||
      requestError?.response?.data?.message ||
      'The institution could not be restored.';
    toast(error.value, 'error');
  } finally {
    archiving.value = false;
  }
}

onMounted(fetchInstitutions);
</script>
