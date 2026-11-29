<template>
  <aside class="w-64 bg-white border-r border-slate-200 flex-shrink-0 hidden md:block">
    <div class="p-6 border-b border-slate-100">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-admin-primary rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md">
          PX
        </div>
        <div>
          <span class="font-bold text-slate-900 text-sm block">PharmExcel</span>
          <span class="text-[10px] uppercase tracking-wide text-slate-400">Platform staff console</span>
        </div>
      </div>
    </div>
    <nav class="p-4 space-y-1">
      <a
        v-for="item in navItems"
        :key="item.path"
        :href="item.path"
        class="sidebar-item"
        :class="{ 'sidebar-item-active': isActive(item.path) }"
      >
        <span>{{ item.icon }}</span>
        <span>{{ item.label }}</span>
      </a>
    </nav>
  </aside>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { path: '/tenants', label: 'Tenants', icon: '🏢' },
  { path: '/drug-catalog', label: 'National drug catalog', icon: '💊' },
  { path: '/users', label: 'Users', icon: '👥' },
  { path: '/audit', label: 'Audit Log', icon: '📋' },
  // { path: '/telemetry', label: 'Telemetry', icon: '📡' },
  // { path: '/assessment', label: 'Assessment', icon: '🧭' },
  // { path: '/technique-monitor', label: 'Technique monitor', icon: '💉' },
  { path: '/governance', label: 'Clinical governance', icon: '⚖️' },
  { path: '/personal-subscriptions', label: 'Personal subscriptions', icon: '👤' },
  { path: '/privacy', label: 'Privacy policy', icon: '🔐' },
];

const isActive = (path) => route.path === path;
</script>
