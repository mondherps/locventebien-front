<script setup lang="ts">
import { useRouter } from 'vue-router'
import { logout } from '@/service/authService'

const router = useRouter()

const handleLogout = () => {
  logout()
  router.push('/login')
}
</script>

<template>
  <header class="flex items-center justify-between mb-8">
    <h1 class="text-2xl font-semibold">Dashboard</h1>

    <button @click="handleLogout" class="text-sm text-gray-600 hover:text-red-500">Logout</button>
  </header>
</template>
