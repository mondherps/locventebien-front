<script setup lang="ts">
defineProps<{ title: string; message: string }>()
</script>

<template>
  <section class="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
    <h1 class="m-0 text-3xl font-bold tracking-tight text-gray-900">{{ title }}</h1>
    <p class="m-0 max-w-md text-lg text-gray-600">{{ message }}</p>
    <v-btn
      to="/"
      color="primary"
      variant="flat"
      rounded="pill"
      size="large"
      class="normal-case tracking-normal"
    >
      Retour à l'accueil
    </v-btn>
  </section>
</template>
