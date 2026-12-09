<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10">
    <div class="pointer-events-none absolute -right-36 -top-40 h-96 w-96 rounded-full bg-teal-100/70 blur-3xl" />
    <div class="relative mx-4 w-full max-w-md">
      <div class="mb-8 text-center">
        <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-admin-primary text-lg font-bold text-white shadow-lg shadow-teal-900/15">
          PX
        </div>
        <h1 class="mb-2 text-3xl font-bold tracking-tight text-slate-900">PharmExcel</h1>
        <p class="text-sm text-slate-600">Intelligent Operations Portal</p>
      </div>

      <div class="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-admin sm:p-8">
        <h2 class="mb-6 text-lg font-semibold text-slate-900">Sign in to your account</h2>
        <form @submit.prevent="handleSubmit" class="space-y-5">
          <div>
            <label for="admin-email" class="mb-2 block text-sm font-medium text-slate-700">Email address</label>
            <input
              id="admin-email"
              v-model="form.email"
              type="email"
              autocomplete="username"
              class="input-admin w-full"
              placeholder="admin@pharmexcel.global"
              required
            />
          </div>

          <div>
            <label for="admin-password" class="mb-2 block text-sm font-medium text-slate-700">Password</label>
            <input
              id="admin-password"
              v-model="form.password"
              type="password"
              autocomplete="current-password"
              class="input-admin w-full"
              placeholder="Enter your password"
              required
            />
          </div>

          <div v-if="error" role="alert" class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {{ error }}
          </div>

          <button
            type="submit"
            class="btn-admin-primary w-full py-3"
            :disabled="isLoading"
          >
            {{ isLoading ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>
      </div>
      <p class="mt-6 text-center text-xs text-slate-500">
        Authorized PharmExcel administrators only
      </p>
      <p class="mt-2 text-center text-xs text-slate-500">
        By signing in you agree to the
        <RouterLink to="/privacy-policy" class="font-medium text-teal-700 underline hover:text-teal-800">Privacy Policy</RouterLink>
        and the
        <RouterLink to="/uganda-dpa-2021" class="font-medium text-teal-700 underline hover:text-teal-800">Uganda Data Protection and Privacy Act (2021) notice</RouterLink>.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();
const isLoading = ref(false);
const error = ref(null);
const form = ref({ email: '', password: '' });

async function handleSubmit() {
  isLoading.value = true;
  error.value = null;
  try {
    await authStore.login(form.value);
    router.push('/admin/dashboard');
  } catch (err) {
    error.value = authStore.error;
  } finally {
    isLoading.value = false;
  }
}
</script>

<style scoped>
/* Custom animations */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>