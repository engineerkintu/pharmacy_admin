<template>
  <header class="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
    <div class="flex items-center justify-between px-6 py-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-admin-primary rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md">
          PX
        </div>
        <span class="text-xl font-bold text-slate-900 tracking-tight">
          Pharm<span class="text-admin-accent">Excel</span> Global
        </span>
      </div>

      <div class="flex items-center gap-4">
        <div v-if="user" class="hidden md:flex items-center gap-2 text-sm text-slate-600">
          <span class="font-medium">{{ user.firstName }} {{ user.lastName }}</span>
          <span class="badge-admin bg-blue-100 text-blue-700">
            {{ user.role }}
          </span>
        </div>
        <div v-if="user" class="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-medium overflow-hidden">
          {{ user.firstName.charAt(0) }}{{ user.lastName.charAt(0) }}
        </div>
        <button @click="$emit('logout')" class="text-slate-600 hover:text-admin-primary hover:bg-slate-100 px-3 py-2 rounded-lg transition-colors">
          Sign out
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
defineProps(['user']);
</script>