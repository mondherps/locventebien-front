<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <aside class="w-64 bg-white border-r px-6 py-8">
    <h2 class="text-xl font-semibold mb-10">LocVenteBien</h2>

    <nav class="space-y-4">
      <button
        class="block text-left w-full text-gray-700 hover:text-indigo-600"
        @click="router.push('/dashboard')"
      >
        Dashboard
      </button>

      <button class="block text-left w-full text-gray-700 hover:text-indigo-600">Mes biens</button>

      <button class="block text-left w-full text-gray-700 hover:text-indigo-600">
        Réservations
      </button>
    </nav>
  </aside>
</template>
