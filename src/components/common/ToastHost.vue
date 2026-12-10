<template>
  <div class="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
    <div
      v-for="entry in toasts"
      :key="entry.id"
      class="pointer-events-auto flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs shadow-lg"
      :class="tones[entry.tone] || tones.info"
    >
      <span class="mt-0.5 shrink-0 font-black" aria-hidden="true">{{ entry.tone === 'error' ? '✕' : entry.tone === 'warning' ? '!' : '✓' }}</span>
      <p class="min-w-0 flex-1 leading-4">{{ entry.message }}</p>
      <button type="button" class="shrink-0 font-black opacity-60 hover:opacity-100" aria-label="Dismiss notification" @click="dismiss(entry.id)">✕</button>
    </div>
  </div>
</template>

<script setup>
import { useToast } from '@/composables/useToast';

const { toasts, dismiss } = useToast();
const tones = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  error: 'border-rose-200 bg-rose-50 text-rose-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  info: 'border-slate-200 bg-white text-slate-800',
};
</script>
