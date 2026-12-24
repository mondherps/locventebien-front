<script setup lang="ts">
import { computed, watch } from 'vue'

const props = defineProps<{
  modelValue: {
    title: string
    description: string
  }
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: typeof props.modelValue): void
  (e: 'valid', value: boolean): void
}>()

function updateField(key: 'title' | 'description', value: string) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  })
}

const isValid = computed(() => {
  return props.modelValue.title.length >= 10 && props.modelValue.description.length >= 20
})

watch(isValid, (val) => emit('valid', val), { immediate: true })
</script>

<template>
  <div class="max-w-xl mx-auto space-y-12">
    <h1 class="text-3xl font-semibold leading-tight">Décris ton logement</h1>

    <!-- TITRE -->
    <input
      :value="modelValue.title"
      @input="updateField('title', ($event.target as HTMLInputElement).value)"
      placeholder="Titre de l’annonce"
      class="w-full text-lg border-b py-3 focus:outline-none"
    />

    <!-- DESCRIPTION -->
    <textarea
      :value="modelValue.description"
      @input="updateField('description', ($event.target as HTMLTextAreaElement).value)"
      placeholder="Description"
      rows="4"
      class="w-full border rounded-xl p-4 text-base focus:outline-none"
    />
  </div>
</template>
