<template>
  <section class="min-h-screen bg-gray-50">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow-xl p-6 border border-gray-200">
          <h2 class="text-xl font-bold text-gray-900 mb-4">Custom Hospital Formulary Builder</h2>
          <div class="space-y-4">
            <div>
              <h3 class="font-medium text-gray-700 mb-2">Select Medications</h3>
              <p class="text-gray-500 text-sm">Search and select medications from the national registry to include in your hospital formulary.</p>
              <div class="relative">
                <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 21l-5.3-5.3a-1.1-1.1 0 0 0-1.6-.8l-2.8 2.8a1.1 1.1 0 0 0 0 1.6l2.8 2.8a1.1 1.1 0 0 0 1.6-.8zM2 4c0-1.1.9-2 2-2h12c1.1 0 2 .9 2 2v2c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V4zm0 6c0-.55.45-1 1-1h10.55c.55 0 1 .45 1 1v12c0 .55-.45 1-1 1H4.71l-.88 1.41a1.5 1.5 0 0 1-1.1 0L2 10c0-.55.45-1 1-1z"/>
                </svg>
                <input type="text" placeholder="Search drugs by generic name..." class="pl-36 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent w-full" />
              </div>
              <div class="mt-4 grid grid-cols-3 gap-2">
                <button v-for="tag in ['Formulary', 'Restricted', 'Non-Formulary']" :key="tag" class="px-4 py-2 text-sm rounded border hover:border-primary-600">{{ tag }}</button>
              </div>
            </div>
            <div>
              <h3 class="font-medium text-gray-700 mb-2">Clinical Protocol Attachment</h3>
              <p class="text-gray-500 text-sm">Attach custom parameters to drug profiles.</p>
              <div class="space-y-3">
                <label class="block text-sm font-medium text-gray-700">
                  <span>Rule: </span>
                  <input type="text" placeholder="If Vancomycin added, require Trough Serum Lab Value within 48 hours" class="mt-1 block w-full rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-600" />
                </label>
                <button class="w-full px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-50 text-primary-700 text-sm transition-colors">Attach Protocol</button>
              </div>
            </div>
            <div>
              <h3 class="font-medium text-gray-700 mb-2">Shortage & Recall Management</h3>
              <p class="text-gray-500 text-sm">Toggle market status for medications.</p>
              <div class="space-y-3">
                <label class="flex items-center space-x-2">
                  <input type="radio" name="status" value="active" class="rounded border-gray-500" />
                  <span class="text-gray-600">Active</span>
                </label>
                <label class="flex items-center space-x-2">
                  <input type="radio" name="status" value="shortage" class="rounded border-gray-500" />
                  <span class="text-gray-600">National Shortage</span>
                </label>
                <label class="flex items-center space-x-2">
                  <input type="radio" name="status" value="recall" class="rounded border-gray-500" />
                  <span class="text-gray-600">Class I Recall</span>
                </label>
              </div>
            </div>
            <div class="bg-white rounded-lg shadow-xl p-6 border border-gray-200">
          <h2 class="text-xl font-bold text-gray-900 mb-4">National Drug Registry</h2>
          <div class="overflow-x-auto">
            <table class="min-w-full">
              <thead>
                <tr class="bg-gray-50">
                  <th class="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Generic Name</th>
                  <th class="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Brand Name</th>
                  <th class="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Formulary Status</th>
                  <th class="py-3 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr class="border-b">
                  <td class="py-4 px-6 text-gray-900">Acetaminophen</td>
                  <td class="py-4 px-6 text-gray-500">Tylenol</td>
                  <td class="py-4 px-6"><span class="px-2 py-1 text-xs font-medium rounded bg-green-100 text-green-800">Formulary</span></td>
                  <td class="py-4 px-6"><button class="text-primary-600 hover:text-primary-700 text-sm">Edit</button><button class="text-red-600 hover:text-red-700 text-sm ml-2">Remove</button></td>
                </tr>
                <tr class="border-b bg-gray-50">
                  <td class="py-4 px-6 text-gray-900">Ibuprofen</td>
                  <td class="py-4 px-6 text-gray-500">Advil</td>
                  <td class="py-4 px-6"><span class="px-2 py-1 text-xs font-medium rounded bg-yellow-100 text-yellow-800">Restricted</span></td>
                  <td class="py-4 px-6"><button class="text-primary-600 hover:text-primary-700 text-sm">Edit</button><button class="text-red-600 hover:text-red-700 text-sm ml-2">Remove</button></td>
                </tr>
                <tr class="border-b">
                  <td class="py-4 px-6 text-gray-900">Morphine</td>
                  <td class="py-4 px-6 text-gray-500">MS Contin</td>
                  <td class="py-4 px-6"><span class="px-2 py-1 text-xs font-medium rounded bg-red-100 text-red-800">Non-Formulary</span></td>
                  <td class="py-4 px-6"><button class="text-primary-600 hover:text-primary-700 text-sm">Edit</button><button class="text-red-600 hover:text-red-700 text-sm ml-2">Remove</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, watch } from "vue";
import { useStore } from "@/store";
import { useRouter } from "vue-router";

const searchQuery = ref("");
const error = ref<string | null>(null);

const store = useStore();
const router = useRouter();
</script>