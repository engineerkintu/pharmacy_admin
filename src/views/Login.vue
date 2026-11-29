<template>
  <div class="min-h-screen flex items-center justify-center bg-admin-surface px-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div class="w-16 h-16 bg-admin-primary rounded-2xl flex items-center justify-center mx-auto mb-4 text-white font-bold text-2xl shadow-lg">
          PX
        </div>
        <h1 class="text-2xl font-bold text-slate-900 mb-2">Sign in</h1>
        <p class="text-slate-600">PharmExcel Operations Portal</p>
      </div>

      <div class="card-admin p-8">
        <form @submit.prevent="handleSubmit" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Email address</label>
            <input
              type="email"
              class="input-admin"
              placeholder="admin@pharmexcel.global"
              v-model="form.email"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <input
              type="password"
              class="input-admin"
              placeholder="••••••••"
              v-model="form.password"
              required
            />
          </div>

          <div v-if="error" class="p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">
            {{ error }}
          </div>

          <button
            type="submit"
            class="btn-admin-primary w-full"
            :disabled="isLoading"
          >
            {{ isLoading ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>
      </div>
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
    router.push('/dashboard');
  } catch (err) {
    error.value = authStore.error;
  } finally {
    isLoading.value = false;
  }
}
</script>