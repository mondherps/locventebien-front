<template>
  <v-app>
    <Navbar />

    <v-main class="bg-gray-50 min-h-screen">
      <v-container fluid class="px-0">
        <router-view />
      </v-container>
    </v-main>

    <Footer />
  </v-app>
</template>

<script setup lang="ts">
import Navbar from '@/components/layout/Navbar.vue'
import Footer from '@/components/layout/Footer.vue'
</script>
