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
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import Sidebar from './Sidebar.vue';
import Navbar from './Navbar.vue';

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
