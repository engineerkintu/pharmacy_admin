<template>
  <div class="admin-shell">
    <Sidebar
      :collapsed="sidebarCollapsed && !isMobile"
      :mobile-open="mobileNavOpen"
      @toggle-collapse="sidebarCollapsed = !sidebarCollapsed"
      @close-mobile="mobileNavOpen = false"
    />
    <div class="admin-main" :class="{ 'admin-main-expanded': sidebarCollapsed }">
      <Navbar
        :user="user"
        @logout="handleLogout"
        @toggle-navigation="toggleNavigation"
      />
      <main class="admin-content">
        <router-view v-slot="{ Component }">
          <transition name="route-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
      <footer class="border-t border-slate-200 bg-white px-4 py-4 sm:px-6">
        <div class="mx-auto flex max-w-7xl flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {{ new Date().getFullYear() }} PharmExcel Global. Academic data processed under the Uganda Data Protection and Privacy Act (2021).</p>
          <nav class="flex flex-wrap items-center gap-x-4 gap-y-1" aria-label="Legal">
            <RouterLink to="/privacy-policy" class="font-medium text-slate-600 hover:text-teal-700 hover:underline">Privacy Policy</RouterLink>
            <RouterLink to="/uganda-dpa-2021" class="font-medium text-slate-600 hover:text-teal-700 hover:underline">Uganda DPA 2021</RouterLink>
            <a href="mailto:privacy@pharmexcelglobal.com" class="font-medium text-slate-600 hover:text-teal-700 hover:underline">Privacy contact</a>
          </nav>
        </div>
      </footer>
      <ToastHost />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import Sidebar from './Sidebar.vue';
import Navbar from './Navbar.vue';
import ToastHost from '@/components/common/ToastHost.vue';

const authStore = useAuthStore();
const router = useRouter();
const user = computed(() => authStore.user);
const sidebarCollapsed = ref(false);
const mobileNavOpen = ref(false);
const isMobile = ref(false);

function toggleNavigation() {
  if (isMobile.value) {
    mobileNavOpen.value = !mobileNavOpen.value;
    return;
  }
  sidebarCollapsed.value = !sidebarCollapsed.value;
}

function closeMobileNavigation(event) {
  if (event.key === 'Escape') mobileNavOpen.value = false;
}

function updateViewport() {
  isMobile.value = window.matchMedia('(max-width: 1023px)').matches;
  if (!isMobile.value) mobileNavOpen.value = false;
}

async function handleLogout() {
  await authStore.logout();
  await router.push('/');
}

onMounted(() => {
  updateViewport();
  window.addEventListener('resize', updateViewport);
  window.addEventListener('keydown', closeMobileNavigation);
});
onUnmounted(() => {
  window.removeEventListener('resize', updateViewport);
  window.removeEventListener('keydown', closeMobileNavigation);
});
</script>

<style>
.route-fade-enter-active,
.route-fade-leave-active {
  transition: opacity 140ms ease, transform 140ms ease;
}

.route-fade-enter-from,
.route-fade-leave-to {
  opacity: 0;
  transform: translateY(3px);
}
</style>
