<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  step: number
  total: number
}>()

const progress = computed(() => Math.round((props.step / props.total) * 100))
</script>

<template>
  <div>
    <span class="text-xs text-gray-500"> Étape {{ step }} sur {{ total }} </span>

    <div class="mt-2 h-1 w-full bg-gray-200 rounded-full overflow-hidden">
      <div class="h-full bg-black transition-all duration-500" :style="{ width: progress + '%' }" />
    </div>
  </div>
</template>
