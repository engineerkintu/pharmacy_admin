<template>
  <section class="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-3">
    <div><h4 class="text-sm font-semibold text-slate-900">{{ label }}</h4><p class="text-[11px] text-slate-500">{{ description }}</p></div>
    <input :value="modelValue" type="url" class="input-admin" placeholder="Paste licensed instructional video URL" @change="$emit('update:modelValue', $event.target.value)" />
    <input type="file" accept="video/mp4,video/webm,video/quicktime" class="w-full rounded border border-slate-300 p-2 text-[10px]" @change="onFile" />
    <div v-if="modelValue" class="aspect-video overflow-hidden rounded-lg bg-black"><video :src="modelValue" class="h-full w-full" controls preload="metadata">Your browser cannot preview this video.</video></div>
    <p class="text-[10px] text-slate-500">Short instructional clip · verify licensed media + accuracy · pending pharmacist admin licensing.</p>
  </section>
</template>
<script setup>
defineProps({ modelValue: { type: String, default: '' }, label: { type: String, required: true }, description: { type: String, default: '' } });
const emit = defineEmits(['update:modelValue']);
async function onFile(event) { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => emit('update:modelValue', String(reader.result || '')); reader.readAsDataURL(file); }
</script>
