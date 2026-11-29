<template>
  <div
    class="card-medical p-5 transition-all duration-200 cursor-pointer"
    :class="['hover:border-brand-300 hover:shadow-medical-hover']"
    @click="selectPlan(plan)"
    role="button"
    tabindex="0"
    @keydown.enter="selectPlan(plan)"
    @keydown.space.prevent
  >
    <div class="flex items-start justify-between">
      <div>
        <h3 class="text-lg font-bold text-slate-900">{{ plan.displayName }}</h3>
        <p class="text-sm text-slate-500 mt-1">{{ plan.durationMonths }} months</p>
        <p v-if="plan.description" class="text-xs text-slate-400 mt-1">{{ plan.description }}</p>
      </div>
      <span v-if="isSelected" class="bg-brand-100 text-brand-700 px-2 py-1 rounded text-xs font-semibold">Selected</span>
    </div>

    <div class="mt-3 text-right">
      <div class="text-2xl font-bold text-slate-900">{{ plan.basePricePerUser }}</div>
      <div class="text-xs text-slate-500">/user</div>
    </div>

    <div class="mt-3 grid grid-cols-2 gap-2 text-xs">
      <div>
        <span class="text-slate-500 uppercase block">Students</span>
        <span class="font-medium">{{ plan.students ?? 'Unlimited' }}</span>
      </div>
      <div>
        <span class="text-slate-500 uppercase block">Duration</span>
        <span class="font-medium">{{ plan.durationMonths }}m</span>
      </div>
    </div>

    <button
      class="mt-3 w-full py-2 rounded-xl font-medium transition-colors"
      :class="['bg-slate-100 text-slate-900 hover:bg-slate-200', isSelected ? 'bg-brand-600 text-white' : '']"
    >
      {{ isSelected ? 'Change' : 'Select' }}
    </button>
  </div>
</template>

<script setup>
import { defineProps, computed } from 'vue';

const props = defineProps({
  plan: {
    type: Object,
    required: true,
  },
  isSelected: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['select']);

const selectPlan = () => {
  emit('select', props.plan);
};
</script>