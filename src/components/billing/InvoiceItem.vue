<template>
  <div class="p-4 border-b border-slate-100 last:border-0">
    <div class="flex items-center justify-between">
      <span class="font-medium text-slate-900">{{ invoice.invoiceNumber }}</span>
      <span class="text-sm text-slate-500">{{ invoice.issueDate | formatDate }}</span>
    </div>

    <div class="mt-2 grid grid-cols-3 gap-4 text-sm">
      <div>
        <span class="text-slate-500 uppercase block">Subtotal</span>
        <span class="font-medium">UGX {{ invoice.subtotal.toLocaleString() }}</span>
      </div>
      <div>
        <span class="text-slate-500 uppercase block">VAT</span>
        <span class="font-medium">UGX {{ (invoice.subtotal * 0.18).toLocaleString() }}</span>
      </div>
      <div>
        <span class="text-slate-500 uppercase block font-bold">Total</span>
        <span class="font-bold text-brand-600">UGX {{ invoice.total.toLocaleString() }}</span>
      </div>
    </div>

    <div class="mt-3 pt-3 border-t border-slate-100">
      <span class="text-xs text-slate-500">Status: </span>
      <span
        :class="['px-2 py-1 rounded text-xs', invoice.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700']"
      >
        {{ invoice.status }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  invoice: {
    type: Object,
    required: true,
  },
});

// Format date filter
const formatDate = function(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

defineExpose({ formatDate });
</script>