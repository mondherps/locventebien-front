<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { MAX_PRICE, type BudgetCriteria } from '@/utils/search'

const props = defineProps<BudgetCriteria>()
const emit = defineEmits<{ change: [budget: BudgetCriteria] }>()

// v-model.number donne '' quand le champ est vidé
const min = ref<number | ''>(props.minPrice ?? '')
const max = ref<number | ''>(props.maxPrice ?? '')
const error = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

watch(
  () => [props.minPrice, props.maxPrice],
  ([minPrice, maxPrice]) => {
    clearTimeout(timer)
    min.value = minPrice ?? ''
    max.value = maxPrice ?? ''
    error.value = ''
  },
)

// On attend la fin de la saisie : « 200 » ne doit pas chercher « 2 », puis « 20 »
function schedule() {
  clearTimeout(timer)
  timer = setTimeout(apply, 600)
}

function apply() {
  clearTimeout(timer)
  const minPrice = min.value === '' ? null : Math.round(min.value)
  const maxPrice = max.value === '' ? null : Math.round(max.value)
  if ((minPrice ?? 0) < 0 || (maxPrice ?? 0) < 0) {
    error.value = 'Le budget doit être positif.'
    return
  }
  if ((minPrice ?? 0) > MAX_PRICE || (maxPrice ?? 0) > MAX_PRICE) {
    error.value = 'Ce montant est trop élevé.'
    return
  }
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    error.value = 'Le minimum dépasse le maximum.'
    return
  }
  error.value = ''
  if (minPrice !== props.minPrice || maxPrice !== props.maxPrice) {
    emit('change', { minPrice, maxPrice })
  }
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <fieldset class="m-0 min-w-0 border-0 p-0">
    <legend class="mb-2 p-0 text-sm font-semibold text-gray-900">Budget par nuit, en dinars</legend>
    <div class="flex items-center gap-3">
      <input
        v-model.number="min"
        type="number"
        min="0"
        inputmode="numeric"
        aria-label="Prix minimum"
        placeholder="Min"
        class="price"
        @input="schedule"
        @change="apply"
      />
      <span>à</span>
      <input
        v-model.number="max"
        type="number"
        min="0"
        inputmode="numeric"
        aria-label="Prix maximum"
        placeholder="Max"
        class="price"
        @input="schedule"
        @change="apply"
      />
    </div>
    <p v-if="error" role="alert" class="m-0 mt-2 text-sm text-red-700">{{ error }}</p>
  </fieldset>
</template>

<style scoped>
.price {
  box-sizing: border-box;
  width: 104px;
  min-height: 48px;
  border: 1px solid #767676;
  border-radius: 12px;
  padding: 0 14px;
  background: #ffffff;
  color: #111827;
  font: inherit;
  font-size: 16px;
}
.price:focus {
  border-color: rgb(var(--v-theme-primary));
  outline: 1px solid rgb(var(--v-theme-primary));
}
</style>
