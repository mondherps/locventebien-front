<script setup lang="ts">
import DashboardLayout from '@/layouts/DashboardLayout.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import { onMounted, ref } from 'vue'
import { getMe } from '@/service/userService'

const user = ref<any>(null)

onMounted(async () => {
  user.value = await getMe()
})
</script>

<template>
  <DashboardLayout>
    <AppSidebar />

    <main class="flex-1 p-10">
      <AppHeader />

      <div class="grid grid-cols-3 gap-6">
        <div class="bg-white p-6 rounded-xl shadow">
          <h3 class="text-sm text-gray-500">Biens</h3>
          <p class="text-2xl font-semibold">3</p>
        </div>

        <div class="bg-white p-6 rounded-xl shadow">
          <h3 class="text-sm text-gray-500">Réservations</h3>
          <p class="text-2xl font-semibold">12</p>
        </div>

        <div class="bg-white p-6 rounded-xl shadow">
          <h3 class="text-sm text-gray-500">Revenus</h3>
          <p class="text-2xl font-semibold">4 200 €</p>
        </div>
      </div>

      <pre class="mt-8 bg-white p-4 rounded-lg text-sm"
        >{{ user }}
      </pre>
    </main>
  </DashboardLayout>
</template>
