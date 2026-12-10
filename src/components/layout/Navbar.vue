<template>
  <header class="admin-topbar">
    <div class="admin-topbar-left">
      <button
        class="admin-icon-button"
        type="button"
        aria-label="Toggle navigation"
        @click="$emit('toggle-navigation')"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <div class="admin-breadcrumbs" aria-label="Breadcrumb">
        <span>Admin</span>
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="m6 3 5 5-5 5" />
        </svg>
        <span class="admin-breadcrumb-current">{{ pageTitle }}</span>
      </div>
    </div>

    <div class="admin-topbar-actions">
      <button class="admin-search-trigger" type="button" @click="openSearch">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <span>Quick search</span>
        <kbd>⌘ K</kbd>
      </button>

      <span class="admin-role-pill">
        <span class="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
        {{ clearanceLabel }}
      </span>

      <span class="admin-health-badge" :class="connected ? 'is-online' : 'is-offline'">
        <span class="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
        {{ connected ? 'Live system health' : 'Reconnecting' }}
      </span>

      <div class="admin-profile">
        <div class="admin-avatar">{{ initials }}</div>
        <div class="hidden sm:block">
          <p class="admin-profile-name">{{ fullName }}</p>
          <p class="admin-profile-role">{{ user?.role?.replaceAll('_', ' ') || 'Administrator' }}</p>
        </div>
        <button
          class="admin-signout"
          type="button"
          aria-label="Sign out"
          title="Sign out"
          @click="$emit('logout')"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M10 17l5-5-5-5m5 5H3m9-9h6a2 2 0 012 2v14a2 2 0 01-2 2h-6" />
          </svg>
        </button>
      </div>
    </div>

    <div v-if="searchOpen" class="admin-command-backdrop" @click.self="closeSearch">
      <section
        class="admin-command"
        role="dialog"
        aria-modal="true"
        aria-label="Quick search"
      >
        <div class="admin-command-input-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            ref="searchInput"
            v-model="query"
            type="search"
            placeholder="Search pages..."
            aria-label="Search pages"
            @keydown.enter="goToFirstResult"
          />
          <kbd>ESC</kbd>
        </div>
        <p class="admin-command-label">Navigation</p>
        <div class="admin-command-results">
          <button
            v-for="item in filteredLinks"
            :key="item.path"
            type="button"
            class="admin-command-result"
            @click="navigate(item.path)"
          >
            <span>{{ item.label }}</span>
            <span class="text-slate-400">Open</span>
          </button>
          <p v-if="!filteredLinks.length" class="admin-command-empty">No matching pages.</p>
        </div>
      </section>
    </div>
  </header>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getSocket } from '@/services/socket';

const props = defineProps({
  user: { type: Object, default: null },
});
defineEmits(['logout', 'toggle-navigation']);

const route = useRoute();
const router = useRouter();
const searchOpen = ref(false);
const query = ref('');
const searchInput = ref(null);
const connected = ref(false);
let socket;

const routeNames = {
  Dashboard: 'Overview',
  DrugCatalog: 'Drug catalog',
  DrugRegistration: 'Drug registration',
  Governance: 'Clinical governance',
  PersonalSubscriptions: 'Subscriptions',
  Tenants: 'Organizations',
  Users: 'Users & access',
  Audit: 'Audit trail',
  Telemetry: 'System telemetry',
  AssessmentDashboard: 'Assessment',
  TechniqueMonitor: 'Technique monitor',
};

const pageTitle = computed(() => routeNames[route.name] || 'Workspace');
const clearanceLabel = computed(() => {
  const role = props.user?.role;
  return {
    super_admin: 'Super Admin',
    admin: 'Admin',
    nda_reviewer: 'NDA Reviewer',
    nda_officer: 'NDA Reviewer',
    pharmacist: 'Pharmacist Admin',
    finance_officer: 'Finance Officer',
    accounts_manager: 'Accounts Manager',
    institution_admin: 'Institution Admin',
    university_staff: 'Institution Admin',
    instructor: 'Instructor',
    student: 'Student',
  }[role] || (role ? role.replaceAll('_', ' ') : 'Administrator');
});
const fullName = computed(() => {
  const name = [props.user?.firstName, props.user?.lastName].filter(Boolean).join(' ');
  return name || 'Administrator';
});
const initials = computed(() => {
  const names = [props.user?.firstName, props.user?.lastName].filter(Boolean);
  return names.map((name) => name.charAt(0)).join('').toUpperCase() || 'PX';
});

const routePaths = {
  Dashboard: '/admin/dashboard',
  DrugCatalog: '/admin/drug-catalog',
  DrugRegistration: '/admin/drug-registration',
  Governance: '/admin/governance',
  PersonalSubscriptions: '/admin/personal-subscriptions',
  Tenants: '/admin/tenants',
  Users: '/admin/users',
  Audit: '/admin/audit',
  Telemetry: '/admin/telemetry',
  AssessmentDashboard: '/admin/assessment',
  TechniqueMonitor: '/admin/technique-monitor',
};

const links = Object.entries(routeNames).map(([name, label]) => ({
  name,
  label,
  path: routePaths[name],
}));

const filteredLinks = computed(() => {
  const normalized = query.value.trim().toLowerCase();
  return normalized
    ? links.filter((item) => item.label.toLowerCase().includes(normalized))
    : links;
});

function openSearch() {
  searchOpen.value = true;
  nextTick(() => searchInput.value?.focus());
}

function closeSearch() {
  searchOpen.value = false;
  query.value = '';
}

async function navigate(path) {
  closeSearch();
  await router.push(path);
}

function goToFirstResult() {
  if (filteredLinks.value[0]) navigate(filteredLinks.value[0].path);
}

function onKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch();
  } else if (event.key === 'Escape') {
    closeSearch();
  }
}

function onConnect() {
  connected.value = true;
}

function onDisconnect() {
  connected.value = false;
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
  socket = getSocket();
  connected.value = socket.connected;
  socket.on('connect', onConnect);
  socket.on('disconnect', onDisconnect);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  socket?.off('connect', onConnect);
  socket?.off('disconnect', onDisconnect);
});
</script>
