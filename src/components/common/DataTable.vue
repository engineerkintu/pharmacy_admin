<template>
  <section class="card-admin">
    <header class="flex flex-col gap-4 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="text-base font-semibold text-slate-900">{{ title }}</h2>
        <p v-if="description" class="mt-1 text-sm text-slate-500">{{ description }}</p>
      </div>
      <label class="relative block w-full sm:max-w-xs">
        <svg
          class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <input
          v-model="searchQuery"
          type="search"
          class="input-admin !pl-9"
          :aria-label="`Search ${title}`"
          :placeholder="`Search ${title.toLowerCase()}...`"
        />
      </label>
    </header>

    <div v-if="$slots.filters" class="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50/60 px-5 py-2.5">
      <slot name="filters" />
    </div>

    <div class="max-h-[68vh] overflow-auto">
      <table class="w-full min-w-[640px] text-left">
        <thead>
          <tr class="border-b border-slate-200">
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              class="whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 first:pl-5"
            >
              <button
                v-if="column.sortable !== false"
                type="button"
                class="inline-flex items-center gap-1.5 hover:text-slate-900"
                @click="toggleSort(column.key)"
              >
                {{ column.label }}
                <span v-if="sortKey === column.key" aria-hidden="true">
                  {{ sortDirection === 'asc' ? '↑' : '↓' }}
                </span>
                <span v-else class="text-slate-300" aria-hidden="true">↕</span>
              </button>
              <span v-else>{{ column.label }}</span>
            </th>
            <th
              scope="col"
              class="whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500 last:pr-5"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <template v-if="loading">
            <tr v-for="row in 5" :key="`loading-${row}`">
              <td v-for="column in columns" :key="column.key" class="px-4 py-4 first:pl-5">
                <span class="admin-skeleton" />
              </td>
              <td class="px-4 py-4 last:pr-5"><span class="admin-skeleton w-16" /></td>
            </tr>
          </template>
          <tr
            v-for="row in sortedRows"
            v-else
            :key="row.id"
            class="transition-colors hover:bg-slate-50/80"
            :class="rowClickable ? 'cursor-pointer' : ''"
            @click="onRowClick($event, row)"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="max-w-[360px] truncate px-4 py-3.5 text-sm text-slate-700 first:pl-5"
              :class="column.numeric ? 'tabular-nums' : ''"
            >
              <component
                :is="column.component"
                v-if="column.component && column.component !== 'BadgeStatus'"
                :value="row[column.key]"
                :row="row"
              />
              <span
                v-else-if="column.component === 'BadgeStatus' || isStatusColumn(column)"
                class="badge-admin"
                :class="statusTone(row[column.key])"
              >
                <span class="h-1.5 w-1.5 rounded-full bg-current" />
                {{ formatValue(row[column.key], column) }}
              </span>
              <span v-else>{{ formatValue(row[column.key], column) }}</span>
            </td>
            <td class="whitespace-nowrap px-4 py-3.5 last:pr-5">
              <slot name="actions" :row="row" />
            </td>
          </tr>
          <tr v-if="!loading && !sortedRows.length">
            <td :colspan="columns.length + 1" class="px-6 py-14 text-center">
              <div class="mx-auto max-w-sm">
                <div class="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="h-5 w-5" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>
                </div>
                <p class="text-sm font-semibold text-slate-800">
                  {{ searchQuery ? 'No matching records' : 'No records yet' }}
                </p>
                <p class="mt-1 text-xs text-slate-500">
                  {{ searchQuery ? 'Try another search term.' : 'Records will appear here when available.' }}
                </p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <footer
      v-if="pagination"
      class="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p class="text-xs text-slate-500 tabular-nums">
        Showing {{ resultStart }}–{{ resultEnd }} of {{ pagination.total }} results
      </p>
      <div class="flex items-center gap-2">
        <button
          type="button"
          :disabled="pagination.page <= 1"
          class="btn-admin-secondary !px-3 !py-1.5 !text-xs"
          @click="$emit('page-change', pagination.page - 1)"
        >
          Previous
        </button>
        <span class="min-w-16 text-center text-xs text-slate-500 tabular-nums">
          {{ pagination.page }} / {{ pagination.totalPages || 1 }}
        </span>
        <button
          type="button"
          :disabled="pagination.page >= pagination.totalPages"
          class="btn-admin-secondary !px-3 !py-1.5 !text-xs"
          @click="$emit('page-change', pagination.page + 1)"
        >
          Next
        </button>
      </div>
    </footer>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  columns: { type: Array, required: true },
  data: { type: Array, required: true },
  pagination: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  rowClickable: { type: Boolean, default: false },
});

const emit = defineEmits(['page-change', 'row-click']);

const searchQuery = ref('');
const sortKey = ref('');
const sortDirection = ref('asc');

const filteredRows = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return props.data;
  return props.data.filter((row) =>
    props.columns.some((column) =>
      String(row[column.key] ?? '').toLowerCase().includes(query),
    ),
  );
});

const sortedRows = computed(() => {
  if (!sortKey.value) return filteredRows.value;
  return [...filteredRows.value].sort((a, b) => {
    const first = a[sortKey.value];
    const second = b[sortKey.value];
    const result = String(first ?? '').localeCompare(String(second ?? ''), undefined, {
      numeric: true,
      sensitivity: 'base',
    });
    return sortDirection.value === 'asc' ? result : -result;
  });
});

const resultStart = computed(() => {
  if (!props.pagination?.total) return 0;
  return (props.pagination.page - 1) * props.pagination.limit + 1;
});

const resultEnd = computed(() => {
  if (!props.pagination) return sortedRows.value.length;
  return Math.min(props.pagination.page * props.pagination.limit, props.pagination.total);
});

function toggleSort(key) {
  if (sortKey.value === key) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortKey.value = key;
    sortDirection.value = 'asc';
  }
}

function isStatusColumn(column) {
  return /status|active|verified|enabled/i.test(column.label);
}

function formatValue(value, column) {
  if (typeof value === 'boolean') {
    if (/verified/i.test(column.label)) return value ? 'Verified' : 'Unverified';
    return value ? 'Active' : 'Inactive';
  }
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
}

function statusTone(value) {
  if (typeof value === 'boolean') return value ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700';
  const status = String(value ?? '').toLowerCase();
  if (/active|verified|approved|paid|success|available/.test(status)) return 'bg-emerald-50 text-emerald-800';
  if (/pending|review|warning|shortage/.test(status)) return 'bg-amber-50 text-amber-900';
  if (/suspend|inactive|recalled|discontinued|failed|blocked/.test(status)) return 'bg-rose-50 text-rose-800';
  return 'bg-slate-100 text-slate-700';
}

function onRowClick(event, row) {
  if (!props.rowClickable) return;
  const el = event.target;
  if (el.closest('button, a, input, select, textarea, [role="button"]')) return;
  emit('row-click', row);
}
</script>

<style scoped>
.admin-skeleton {
  display: block;
  width: min(100%, 150px);
  height: 12px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f1f5f9 25%, #e8eef5 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: skeleton-shimmer 1.5s ease-in-out infinite;
}

@keyframes skeleton-shimmer {
  to {
    background-position: -200% 0;
  }
}
</style>
