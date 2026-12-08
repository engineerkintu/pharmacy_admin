<template><button type="button" class="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50" :aria-label="label || `Back to ${fallbackLabel}`" @click="goBack"><span aria-hidden="true">←</span>{{ label || 'Back' }}</button></template>
<script setup>
import { useRouter } from 'vue-router';
const props = defineProps({ fallbackTo: { type: String, default: '/' }, fallbackLabel: { type: String, default: 'Dashboard' }, label: { type: String, default: '' } }); const router = useRouter();
function goBack() { if (window.history.state?.back || window.history.length > 1) router.back(); else router.replace(props.fallbackTo); }
</script>
