<template>
  <div v-if="mobileOpen" class="admin-sidebar-backdrop" @click="$emit('close-mobile')" />
  <aside
    class="admin-sidebar"
    :class="{
      'admin-sidebar-collapsed': collapsed,
      'admin-sidebar-mobile-open': mobileOpen,
    }"
    aria-label="Administration navigation"
  >
    <div class="admin-sidebar-brand">
      <RouterLink to="/admin/dashboard" class="admin-brand-mark" aria-label="PharmExcel dashboard">
        PX
      </RouterLink>
      <div v-if="!collapsed" class="min-w-0">
        <span class="block truncate text-sm font-semibold text-slate-900">PharmExcel</span>
        <span class="block truncate text-[11px] text-slate-500">Administration</span>
      </div>
      <button
        class="admin-icon-button ml-auto hidden lg:inline-flex"
        type="button"
        :aria-label="collapsed ? 'Expand navigation' : 'Collapse navigation'"
        @click="$emit('toggle-collapse')"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <button
        class="admin-icon-button ml-auto lg:hidden"
        type="button"
        aria-label="Close navigation"
        @click="$emit('close-mobile')"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>

    <nav class="admin-nav" aria-label="Main navigation">
      <section v-for="group in navGroups" :key="group.label" class="admin-nav-group">
        <h2 v-if="!collapsed" class="admin-nav-heading">{{ group.label }}</h2>
        <RouterLink
          v-for="item in group.items"
          :key="item.path"
          :to="item.path"
          class="admin-nav-item"
          :class="{ 'admin-nav-item-active': isActive(item.path) }"
          :aria-label="collapsed ? item.label : undefined"
          :title="collapsed ? item.label : undefined"
          @click="$emit('close-mobile')"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path :d="item.icon" />
          </svg>
          <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
        </RouterLink>
      </section>
    </nav>

    <div v-if="!collapsed" class="admin-sidebar-footer">
      <span class="admin-status-dot" />
      <span>Secure admin workspace</span>
    </div>
  </aside>
</template>

<script setup>
import { useRoute } from 'vue-router';

defineProps({
  collapsed: { type: Boolean, default: false },
  mobileOpen: { type: Boolean, default: false },
});

defineEmits(['toggle-collapse', 'close-mobile']);

const route = useRoute();

const navGroups = [
  {
    label: 'Management',
    items: [
      { path: '/admin/dashboard', label: 'Overview', icon: 'M3 10.5L12 3l9 7.5M5.25 9v10.5h13.5V9M9 19.5v-6h6v6' },
      { path: '/admin/tenants', label: 'Organizations', icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4' },
      { path: '/admin/institutions', label: 'Institutions', icon: 'M4 21V5a2 2 0 012-2h8a2 2 0 012 2v16M8 7h4M8 11h4M8 15h4M16 9h2a2 2 0 012 2v10M18 13h.01M18 17h.01' },
      { path: '/admin/users', label: 'Users & access', icon: 'M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m6-10a4 4 0 100-8 4 4 0 000 8zm7-3h5m-2.5-2.5v5' },
    ],
  },
  {
    label: 'Catalog & formulary',
    items: [
      { path: '/drug-catalog', label: 'Drug catalog', icon: 'M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 014 16.5v-11zM4 16.5A2.5 2.5 0 016.5 14H20M12 6v5m-2.5-2.5h5' },
      { path: '/catalog/register', label: 'Register NDA drug', icon: 'M12 3v18m9-9H3m16.36-6.36L4.64 18.36m14.72 0L4.64 5.64' },
      { path: '/admin/governance', label: 'Licensing queue', icon: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zm-4-11l2.5 2.5L16 8' },
    ],
  },
  {
    label: 'Compliance & audit',
    items: [
      { path: '/admin/governance', label: 'Clinical governance', icon: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zm-4-11l2.5 2.5L16 8' },
      { path: '/admin/audit', label: 'Audit trail', icon: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' },
    ],
  },
  {
    label: 'System settings',
    items: [
      { path: '/admin/telemetry', label: 'System telemetry', icon: 'M3 12h4l3-9 4 18 3-9h4' },
      { path: '/admin/assessment', label: 'Assessment', icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11' },
      { path: '/admin/technique-monitor', label: 'Technique monitor', icon: 'M7 3h10v4H7zM5 7h14v14H5zM9 11h6m-6 4h6' },
      { path: '/admin/personal-subscriptions', label: 'Subscriptions', icon: 'M4 7h16M4 12h16M4 17h16M7 4v3m10-3v3m-10 5v3m10-3v3m-10 2v3m10-3v3' },
    ],
  },
];

function isActive(path) {
  return route.path === path || route.path.startsWith(`${path}/`);
}
</script>
