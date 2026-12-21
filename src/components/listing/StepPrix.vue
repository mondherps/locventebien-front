<script setup lang="ts">
const price = defineModel<number | null>()
</script>

<template>
  <div class="max-w-xl mx-auto space-y-10 text-center">
    <div>
      <h1 class="text-3xl font-semibold">Fixe ton prix</h1>
      <p class="text-gray-500 text-sm mt-1">Tu pourras le modifier plus tard.</p>
    </div>

    <div class="flex items-center justify-center gap-3">
      <span class="text-2xl">€</span>
      <input
        v-model="price"
        type="number"
        placeholder="80"
        class="text-5xl font-semibold w-32 text-center border-b focus:outline-none"
      />
      <span class="text-gray-500">/ nuit</span>
    </div>
  </div>
</template>
