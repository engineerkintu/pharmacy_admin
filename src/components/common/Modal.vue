<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center"
  >
    <div
      class="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
      @click="$emit('close')"
    />
    <div
      class="relative bg-white rounded-2xl shadow-admin overflow-hidden w-full max-w-lg mx-4 transform transition-all"
      :class="{ 'scale-95 opacity-0': !isOpen, 'scale-100 opacity-100': isOpen }"
    >
      <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
        <h3 class="text-lg font-bold text-slate-900">{{ title }}</h3>
        <button
          @click="$emit('close')"
          class="text-slate-400 hover:text-slate-600 transition-colors"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div class="px-6 py-4">
        <slot />
      </div>
      <div v-if="$slots.footer" class="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

defineProps({
  isOpen: { type: Boolean, default: false },
  title: { type: String, default: 'Modal' },
});

const isOpen = computed(() => props.isOpen);
</script>