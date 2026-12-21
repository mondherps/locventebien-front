<script setup lang="ts">
import { computed, watch } from 'vue'

const props = defineProps<{
  modelValue: {
    maxGuests: number
    bedrooms: number
    beds: number
    bathrooms: number
  }
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: typeof props.modelValue): void
  (e: 'valid', value: boolean): void
}>()

function updateField(key: keyof typeof props.modelValue, value: number) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  })
}

function getMinValue(key: keyof typeof props.modelValue): number {
  if (key === 'maxGuests') return 1
  if (key === 'beds') return 1
  if (key === 'bathrooms') return 0.5
  return 0
}

function getIncrement(key: keyof typeof props.modelValue): number {
  return key === 'bathrooms' ? 0.5 : 1
}

function increment(key: keyof typeof props.modelValue) {
  const currentValue = props.modelValue[key] || 0
  const step = getIncrement(key)
  updateField(key, currentValue + step)
}

function decrement(key: keyof typeof props.modelValue) {
  const currentValue = props.modelValue[key] || 0
  const minValue = getMinValue(key)
  const step = getIncrement(key)
  if (currentValue > minValue) {
    updateField(key, currentValue - step)
  }
}

function canDecrement(key: keyof typeof props.modelValue): boolean {
  const currentValue = props.modelValue[key] || 0
  const minValue = getMinValue(key)
  return currentValue > minValue
}

const isValid = computed(() => {
  return (
    (props.modelValue.maxGuests || 0) >= 1 &&
    (props.modelValue.bedrooms || 0) >= 0 &&
    (props.modelValue.beds || 0) >= 1 &&
    (props.modelValue.bathrooms || 0) >= 0.5
  )
})

watch(isValid, (val) => emit('valid', val), { immediate: true })

const items = [
  { key: 'maxGuests', label: 'Voyageurs', description: 'Nombre maximum de voyageurs' },
  { key: 'bedrooms', label: 'Chambres', description: 'Chambres disponibles' },
  { key: 'beds', label: 'Lits', description: 'Nombre total de lits' },
  { key: 'bathrooms', label: 'Salles de bain', description: 'Salles de bain complètes' },
]
</script>

<template>
  <div class="max-w-xl mx-auto space-y-6">
    <div>
      <h1 class="text-2xl font-semibold leading-tight mb-2">
        Donnez les informations principales concernant votre logement
      </h1>
      <p class="text-sm text-gray-600">
        Vous pourrez ajouter d'autres informations plus tard, comme les types de lit.
      </p>
    </div>

    <!-- Liste des compteurs -->
    <div class="space-y-4 pt-4">
      <div
        v-for="item in items"
        :key="item.key"
        class="flex items-center justify-between py-6 border-b"
      >
        <!-- Label -->
        <div class="flex-1">
          <div class="text-base font-medium text-gray-900">
            {{ item.label }}
          </div>
        </div>

        <!-- Compteur -->
        <div class="flex items-center gap-0.5">
          <!-- Bouton - -->
          <button
            @click="decrement(item.key as keyof typeof props.modelValue)"
            :disabled="!canDecrement(item.key as keyof typeof props.modelValue)"
            class="w-8 h-8 rounded-full border flex items-center justify-center transition-all counter-button"
            :class="[
              !canDecrement(item.key as keyof typeof props.modelValue)
                ? 'border-gray-300 text-gray-300 cursor-not-allowed'
                : 'border-gray-500 text-gray-700 hover:border-black hover:shadow-md active:scale-95'
            ]"
            type="button"
          >
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M20 12H4" />
            </svg>
          </button>

          <!-- Valeur -->
          <div class="w-12 text-center text-base font-medium">
            {{ (props.modelValue[item.key as keyof typeof props.modelValue] || 0) }}
          </div>

          <!-- Bouton + -->
          <button
            @click="increment(item.key as keyof typeof props.modelValue)"
            class="w-8 h-8 rounded-full border border-gray-500 text-gray-700 flex items-center justify-center transition-all hover:border-black hover:shadow-md active:scale-95 counter-button"
            type="button"
          >
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.max-w-xl {
  max-width: 600px;
}

.counter-button {
  border-width: 1.5px;
}
</style>
