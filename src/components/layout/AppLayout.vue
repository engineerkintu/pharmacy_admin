<template>
  <div class="flex flex-1 overflow-hidden">
    <Sidebar :user="user" />
    <main class="flex-1 overflow-y-auto bg-admin-surface p-6">
      <Navbar :user="user" @logout="handleLogout" />
      <div class="mt-6">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import Sidebar from './Sidebar.vue';
import Navbar from './Navbar.vue';

const authStore = useAuthStore();
const user = computed(() => authStore.user);

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<script>
import { useRouter } from 'vue-router';
const router = useRouter();
</script>