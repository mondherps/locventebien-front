<template>
  <v-app>
    <AppNavbar />

    <v-main class="bg-gray-50 min-h-screen">
      <v-container fluid class="px-0">
        <router-view />
      </v-container>
    </v-main>

    <AppFooter />
  </v-app>
</template>

<script setup lang="ts">
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
</script>
