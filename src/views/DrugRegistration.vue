<template>
  <section class="min-h-screen">
    <div class="mx-auto max-w-5xl py-2">
      <nav aria-label="Breadcrumb" class="mb-4 flex items-center gap-2 text-xs text-slate-500"><RouterLink to="/admin/dashboard" class="hover:text-admin-primary">Dashboard</RouterLink><span>›</span><RouterLink to="/admin/drug-catalog" class="hover:text-admin-primary">Drug Catalog</RouterLink><span>›</span><span class="font-semibold text-slate-800">Catalog Register</span></nav>
      <BackButton class="mb-4" fallback-to="/admin/drug-catalog" fallback-label="Dashboard" />
      <DrugRegistrationWizardDrawer standalone :read-only="isReadOnly" :mode="'create'" @saved="saved" />
      <footer class="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs leading-5 text-blue-950"><strong>Source attribution:</strong> Uganda National Drug Authority (NDA) Registry + Pharmacopeial Source Attribution + UNBS + official pharmacopeial + licensed manufacturer sources.</footer>
    </div>
  </section>
</template>
<script setup>
import { computed } from 'vue'; import { useRouter } from 'vue-router'; import DrugRegistrationWizardDrawer from '@/components/catalog/DrugRegistrationWizardDrawer.vue'; import BackButton from '@/components/common/BackButton.vue';
const router = useRouter(); let parsedUser = null; try { parsedUser = JSON.parse(localStorage.getItem('user') || 'null'); } catch { parsedUser = null; } const role = parsedUser?.role ?? ''; const isReadOnly = computed(() => role === 'nda_reviewer' || !['admin', 'super_admin'].includes(role));
async function saved() { await router.push('/admin/drug-catalog'); }
</script>
