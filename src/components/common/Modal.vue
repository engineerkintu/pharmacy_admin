<template>
  <div
    v-if="isOpen"
    :class="variant === 'drawer' ? 'admin-slideover-backdrop' : 'fixed inset-0 z-50 flex items-center justify-center p-4'"
  >
    <button
      class="absolute inset-0 cursor-default bg-slate-950/35 backdrop-blur-[2px]"
      type="button"
      aria-label="Close dialog"
      @click="$emit('close')"
    />
    <section
      :class="variant === 'drawer'
        ? 'admin-slideover'
        : 'relative flex max-h-[min(90vh,760px)] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl'"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
    >
      <header class="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 class="text-base font-semibold text-slate-900">{{ title }}</h2>
        <button
          type="button"
          class="admin-icon-button"
          aria-label="Close dialog"
          @click="$emit('close')"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>
      <div class="overflow-y-auto px-5 py-5">
        <slot />
      </div>
      <footer v-if="$slots.footer" class="flex justify-end gap-2 border-t border-slate-200 px-5 py-4">
        <slot name="footer" />
      </footer>
    </section>
  </div>
</template>

<script setup>
defineProps({
  isOpen: { type: Boolean, default: false },
  title: { type: String, default: 'Dialog' },
  variant: { type: String, default: 'dialog' },
});

defineEmits(['close']);
</script>
