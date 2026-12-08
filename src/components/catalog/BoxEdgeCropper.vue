<template>
  <section class="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h4 class="text-sm font-semibold text-slate-900">{{ label }}</h4>
        <p class="text-[11px] text-slate-500">{{ description || 'Original commercial packaging · verify printed regulatory fields.' }}</p>
      </div>
      <span class="rounded-full px-2 py-1 text-[10px] font-bold" :class="marginQualityClass">Edge margins · {{ marginQuality }}</span>
    </div>

    <div
      v-if="requireEdgeCrop"
      class="rounded-lg border border-teal-300 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-950"
      role="status"
      aria-live="polite"
    >{{ GUIDANCE }}</div>

    <div class="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(240px,0.8fr)]">
      <div class="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-300 bg-[radial-gradient(circle_at_center,#fff,#eef2f7)]">
        <img v-if="sourceUrl" :src="sourceUrl" :alt="label" class="h-full w-full object-contain" :style="previewStyle" />
        <div v-else class="flex h-full items-center justify-center p-4 text-center text-xs text-slate-500">Upload original commercial packaging or paste a licensed image URL</div>
        <!-- Edge-snap cropper overlay: aspect-ratio + perspective + rotation/zoom + margin. -->
        <div v-if="sourceUrl && showCropper" class="pointer-events-none absolute inset-3 overflow-hidden rounded border border-teal-400/80 bg-transparent" aria-label="Edge-Snap Cropper Overlay">
          <div class="absolute inset-0 rounded-sm border-2 border-teal-400 shadow-[0_0_0_9999px_rgba(15,23,42,.16)]" :style="cropFrameStyle"></div>
          <div class="absolute inset-0 grid grid-cols-3 grid-rows-3" aria-label="Perspective grid lines"><span v-for="n in 9" :key="n" class="border border-white/60"></span></div>
          <div class="absolute inset-x-0 top-1/3 border-t border-dashed border-teal-500/60"></div><div class="absolute inset-x-0 top-2/3 border-t border-dashed border-teal-500/60"></div><div class="absolute inset-y-0 left-1/3 border-l border-dashed border-teal-500/60"></div><div class="absolute inset-y-0 left-2/3 border-l border-dashed border-teal-500/60"></div>
          <span class="absolute left-1 top-1 rounded bg-slate-950/75 px-1 py-0.5 text-[8px] font-bold text-white">OUTER EDGE SNAP</span>
          <span class="absolute right-1 top-1 rounded bg-slate-950/75 px-1 py-0.5 text-[8px] text-teal-100">aspect {{ aspectRatio }} · margin {{ crop.margin }}%</span>
        </div>
      </div>
      <div class="space-y-2 text-[10px] font-semibold text-slate-600">
        <div class="flex gap-2"><input class="input-admin flex-1" :value="modelValue" placeholder="Paste image URL or upload below" @change="onUrlChange" /><button type="button" class="btn-admin-secondary" @click="snapToEdges">Edge snap</button></div>
        <input type="file" accept="image/*" class="w-full rounded border border-slate-300 p-2 text-[10px]" @change="onFile" />
        <label v-if="sourceUrl">Rotation handle {{ crop.rotation }}°<input type="range" min="-15" max="15" step="0.1" v-model.number="crop.rotation" class="w-full" @change="applyCrop" /></label>
        <label v-if="sourceUrl">Zoom handle {{ crop.zoom.toFixed(2) }}×<input type="range" min="0.85" max="1.25" step="0.01" v-model.number="crop.zoom" class="w-full" @change="applyCrop" /></label>
        <label v-if="sourceUrl">Crop X {{ crop.x }}%<input type="range" min="0" max="20" v-model.number="crop.x" class="w-full" @change="applyCrop" /></label>
        <label v-if="sourceUrl">Crop Y {{ crop.y }}%<input type="range" min="0" max="20" v-model.number="crop.y" class="w-full" @change="applyCrop" /></label>
        <label v-if="sourceUrl">Crop width {{ crop.width }}%<input type="range" min="75" max="100" v-model.number="crop.width" class="w-full" @change="applyCrop" /></label>
        <label v-if="sourceUrl">Crop height {{ crop.height }}%<input type="range" min="75" max="100" v-model.number="crop.height" class="w-full" @change="applyCrop" /></label>
        <label>Edge-margin quality {{ crop.margin }}%<input type="range" min="0" max="10" v-model.number="crop.margin" class="w-full" /></label>
        <button v-if="sourceUrl" type="button" class="btn-admin-primary w-full" @click="applyCrop">Apply crop + perspective alignment</button>
        <button v-if="sourceUrl" type="button" class="btn-admin-secondary w-full" @click="showCropper = !showCropper">{{ showCropper ? 'Hide' : 'Show' }} Edge-Snap Cropper Overlay</button>
      </div>
    </div>
    <p v-if="notice" class="rounded-lg border border-teal-200 bg-white p-2 text-[10px] font-semibold text-teal-950" role="alert">{{ notice }}</p>
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';

const GUIDANCE = 'Align crop guides strictly along the outer edges of the medication box so no background clutter or cut-off labels remain';

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, required: true },
  description: { type: String, default: '' },
  requireEdgeCrop: { type: Boolean, default: false },
  aspectRatio: { type: String, default: '1 / 1' },
});
const emit = defineEmits(['update:modelValue', 'crop', 'guidance']);

const sourceUrl = ref(props.modelValue || '');
const originalSourceUrl = ref(props.modelValue || '');
const showCropper = ref(false);
const notice = ref('');
const fileName = ref('');
const crop = reactive({ x: 4, y: 4, width: 92, height: 92, rotation: 0, zoom: 1, margin: 4, edgeSnapped: false });
watch(() => props.modelValue, (value) => { if (value !== sourceUrl.value && value !== undefined) sourceUrl.value = value || ''; });

const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, Number(value) || 0));
const previewStyle = computed(() => ({ transform: `scale(${crop.zoom}) rotate(${crop.rotation}deg)`, transformOrigin: 'center', transition: 'transform 150ms ease' }));
const cropFrameStyle = computed(() => ({ left: `${crop.x}%`, top: `${crop.y}%`, width: `${crop.width}%`, height: `${crop.height}%`, aspectRatio: props.aspectRatio, margin: `${crop.margin}%` }));
const marginQuality = computed(() => { const remaining = Math.max(0, 100 - (crop.x + crop.width)); const bottom = Math.max(0, 100 - (crop.y + crop.height)); const error = Math.max(crop.x, crop.y, remaining, bottom); if (crop.edgeSnapped || error <= crop.margin + 1) return 'Good · snapped'; if (error <= 8) return 'Review'; return 'Adjust'; });
const marginQualityClass = computed(() => marginQuality.value.startsWith('Good') ? 'bg-emerald-100 text-emerald-800' : marginQuality.value === 'Review' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700');

function snapToEdges() { crop.x = 0; crop.y = 0; crop.width = 100; crop.height = 100; crop.rotation = 0; crop.zoom = 1; crop.margin = 0; crop.edgeSnapped = true; showCropper.value = true; void applyCrop(); }
function onUrlChange(event) { const value = event.target.value.trim(); sourceUrl.value = value; originalSourceUrl.value = value; emit('update:modelValue', value); showCropper.value = Boolean(value); }
async function onFile(event) { const file = event.target.files?.[0]; if (!file) return; fileName.value = file.name; const dataUrl = await readFileAsDataUrl(file); sourceUrl.value = dataUrl; originalSourceUrl.value = dataUrl; emit('update:modelValue', dataUrl); showCropper.value = true; notice.value = GUIDANCE; emit('guidance', GUIDANCE); await applyCrop(); }
function readFileAsDataUrl(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result || '')); reader.onerror = reject; reader.readAsDataURL(file); }); }

async function applyCrop() { if (!originalSourceUrl.value) return; let output = originalSourceUrl.value; try { output = await renderCroppedImage(originalSourceUrl.value, { ...crop }); } catch { /* Keep original alignment + metadata; remote images may block canvas reads. */ output = originalSourceUrl.value; } emit('update:modelValue', output); emit('crop', { ...crop, outputUrl: output, sourceUrl: originalSourceUrl.value, fileName: fileName.value }); }
async function renderCroppedImage(url, cropState) {
  if (!url || typeof document === 'undefined') return url;
  const image = await loadImage(url); const fullWidth = image.naturalWidth || image.width || 1000; const fullHeight = image.naturalHeight || image.height || 1000;
  const sourceWidthFull = fullWidth * clamp(cropState.width, 1, 100) / 100; const sourceHeightFull = fullHeight * clamp(cropState.height, 1, 100) / 100; const sourceW = sourceWidthFull / clamp(cropState.zoom, 0.5, 2); const sourceH = sourceHeightFull / clamp(cropState.zoom, 0.5, 2); const sourceX = fullWidth * clamp(cropState.x, 0, 90) / 100; const sourceY = fullHeight * clamp(cropState.y, 0, 90) / 100;
  const outputWidth = Math.max(1, Math.round(sourceW)); const outputHeight = Math.max(1, Math.round(sourceH)); const canvas = document.createElement('canvas'); canvas.width = outputWidth; canvas.height = outputHeight; const context = canvas.getContext('2d'); if (!context) return url;
  context.translate(outputWidth / 2, outputHeight / 2); context.rotate(((cropState.rotation || 0) * Math.PI) / 180); context.scale(1, 1); context.drawImage(image, sourceX, sourceY, sourceW, sourceH, -outputWidth / 2, -outputHeight / 2, outputWidth, outputHeight); context.setTransform(1, 0, 0, 1, 0, 0); return canvas.toDataURL('image/webp', 0.92);
}
function loadImage(url) { return new Promise((resolve, reject) => { const image = new Image(); image.crossOrigin = 'anonymous'; image.onload = () => resolve(image); image.onerror = reject; image.src = url; }); }
</script>
