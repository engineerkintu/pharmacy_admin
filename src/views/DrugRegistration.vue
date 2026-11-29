<template>
  <section class="card-admin p-6 space-y-4">
    <h1 class="text-2xl font-bold text-slate-900">Drug Registration</h1>
    <p class="text-slate-600">Register a manufactured product in the national drug catalog.</p>
    <form class="grid gap-4 max-w-xl" @submit.prevent="submit">
      <input v-model="form.generic_name" class="input-admin" required placeholder="Generic name" />
      <input v-model="form.brand_name" class="input-admin" placeholder="Brand name" />
      <input v-model="form.therapeutic_class" class="input-admin" placeholder="Therapeutic class" />
      <textarea v-model="form.therapeutic_indication" class="input-admin" placeholder="Approved indications"></textarea>
      <input v-model="form.source_url" class="input-admin" placeholder="NDA source URL" />
      <hr class="my-2" />
      <p class="text-sm font-semibold text-slate-700">Market product and media (optional)</p>
      <input v-model="form.dosage_form" class="input-admin" placeholder="Dosage form (tablet, capsule, syrup...)" />
      <input v-model="form.strength" class="input-admin" placeholder="Strength (e.g. 500mg)" />
      <input v-model="form.nda_reg_num" class="input-admin" placeholder="NDA registration number" />
      <input v-model="form.package_size" class="input-admin" placeholder="Package size (e.g. 30 tablets)" />
      <input v-model="form.image_box_art_url" class="input-admin" placeholder="Licensed box-art image URL" />
      <input v-model="form.image_pill_url" class="input-admin" placeholder="Licensed product image URL" />
      <input v-model="form.video_instruction_url" class="input-admin" placeholder="Instruction video URL" />
      <button class="btn-admin-primary" type="submit" :disabled="saving">{{ saving ? 'Saving…' : 'Register drug' }}</button>
      <p v-if="message" class="text-emerald-700">{{ message }}</p>
      <p v-if="error" class="text-red-700">{{ error }}</p>
    </form>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { api } from '@/services/api';

const form = reactive({ generic_name: '', brand_name: '', therapeutic_class: '', therapeutic_indication: '', source_url: '', dosage_form: '', strength: '', nda_reg_num: '', package_size: '', image_box_art_url: '', image_pill_url: '', video_instruction_url: '' });
const saving = ref(false);
const message = ref('');
const error = ref('');

async function submit() {
  saving.value = true; message.value = ''; error.value = '';
  try {
    const concept = await api.post('/drug-concept/chemical', { ...form, source_attributions: [{ name: 'Uganda National Drug Authority registry', url: form.source_url || undefined, retrievedAt: new Date().toISOString() }] });
    if (form.brand_name) {
      const product = await api.post('/drug-concept/manufactured', { chemical_concept_id: concept.data.id, brand_name: form.brand_name, dosage_form: form.dosage_form || 'not specified', strength: form.strength || 'not specified', available_strengths: form.strength || '', standard_posology: '', max_daily_dose_limit: '', route_of_administration: '', administration_instructions: '' });
      if (form.nda_reg_num && (form.image_box_art_url || form.image_pill_url)) await api.post('/drug-concept/packaging', { chemical_concept_id: concept.data.id, manufactured_drug_id: product.data.id, nda_reg_num: form.nda_reg_num, package_size: form.package_size || 'not specified', image_box_art_url: form.image_box_art_url || form.image_pill_url, image_pill_url: form.image_pill_url || form.image_box_art_url, video_instruction_url: form.video_instruction_url || undefined, physical_description_metatags: 'Pending pharmacist media review' });
    }
    message.value = 'Drug concept and marketed product registered successfully.';
    Object.assign(form, { generic_name: '', brand_name: '', therapeutic_class: '', therapeutic_indication: '', source_url: '', dosage_form: '', strength: '', nda_reg_num: '', package_size: '', image_box_art_url: '', image_pill_url: '', video_instruction_url: '' });
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to register drug.';
  } finally { saving.value = false; }
}
</script>
