<template>
  <div class="card-admin overflow-hidden">
    <div class="p-6 border-b border-slate-200">
      <h2 class="text-lg font-bold text-slate-900">{{ title }}</h2>
      <p v-if="description" class="text-sm text-slate-500 mt-1">{{ description }}</p>
    </div>

    <div class="overflow-x-auto p-6">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50 border-b border-slate-200">
            <th
              v-for="column in columns"
              :key="column.key"
              class="px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider"
            >
              {{ column.label }}
            </th>
            <th class="px-4 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr
            v-for="row in data"
            :key="row.id"
            class="hover:bg-slate-50 transition-colors"
          >
            <td v-for="column in columns" :key="column.key" class="px-4 py-3 text-sm text-slate-700">
              <component
                :is="column.component || 'span'"
                :value="row[column.key]"
                :row="row"
              />
            </td>
            <td class="px-4 py-3">
              <slot name="actions" :row="row" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="pagination" class="p-6 border-t border-slate-200 flex items-center justify-between">
      <p class="text-sm text-slate-600">
        Showing {{ (pagination.page - 1) * pagination.limit + 1 }} to
        {{ Math.min(pagination.page * pagination.limit, pagination.total) }} of
        {{ pagination.total }} results
      </p>
      <div class="flex items-center gap-2">
        <button
          :disabled="pagination.page === 1"
          @click="() => $emit('page-change', pagination.page - 1)"
          class="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          :disabled="pagination.page === pagination.totalPages"
          @click="() => $emit('page-change', pagination.page + 1)"
          class="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';

defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  columns: { type: Array, required: true },
  data: { type: Array, required: true },
  pagination: { type: Object, default: null },
});
</script>