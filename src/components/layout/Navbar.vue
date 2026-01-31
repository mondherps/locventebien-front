<template>
  <v-app-bar flat height="72" class="border-b border-gray-200 bg-white px-6">
    <!-- Logo -->
    <div class="text-xl font-semibold tracking-tight cursor-pointer" @click="$router.push('/')">
      Stay<span class="text-primary">Zen</span>
    </div>

    <v-spacer />

    <!-- Actions -->
    <div class="flex items-center gap-4">
      <v-btn v-if="!isAuth" variant="text" @click="$router.push('/login')"> Se connecter </v-btn>

      <v-btn v-if="isAuth" variant="text" @click="$router.push('/dashboard')"> Dashboard </v-btn>

      <v-btn v-if="isAuth" color="primary" variant="flat" @click="handleLogout"> Logout </v-btn>
    </div>
  </v-app-bar>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { logout } from '@/service/authService'

const router = useRouter()

const isAuth = computed(() => {
  return !!localStorage.getItem('token')
})

function handleLogout() {
  logout()
  router.push('/login')
}
</script>
