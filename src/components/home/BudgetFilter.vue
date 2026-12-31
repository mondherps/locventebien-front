<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MAX_PRICE, type BudgetCriteria } from '@/utils/search'

const { t } = useI18n()
const props = defineProps<BudgetCriteria>()
const emit = defineEmits<{ change: [budget: BudgetCriteria] }>()

// v-model.number donne '' quand le champ est vidé
const min = ref<number | ''>(props.minPrice ?? '')
const max = ref<number | ''>(props.maxPrice ?? '')
// Clé du message : le texte suit ainsi la langue choisie
const errorKey = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

watch(
  () => [props.minPrice, props.maxPrice],
  ([minPrice, maxPrice]) => {
    clearTimeout(timer)
    min.value = minPrice ?? ''
    max.value = maxPrice ?? ''
    errorKey.value = ''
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
    errorKey.value = 'search.budgetNegative'
    return
  }
  if ((minPrice ?? 0) > MAX_PRICE || (maxPrice ?? 0) > MAX_PRICE) {
    errorKey.value = 'search.budgetTooHigh'
    return
  }
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    errorKey.value = 'search.budgetReversed'
    return
  }
  errorKey.value = ''
  if (minPrice !== props.minPrice || maxPrice !== props.maxPrice) {
    emit('change', { minPrice, maxPrice })
  }
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <fieldset class="m-0 min-w-0 border-0 p-0">
    <legend class="mb-2 p-0 text-sm font-semibold text-gray-900">{{ t('search.budget') }}</legend>
    <div class="flex items-center gap-3">
      <input
        v-model.number="min"
        type="number"
        min="0"
        inputmode="numeric"
        :aria-label="t('search.minPrice')"
        :placeholder="t('search.min')"
        class="price"
        @input="schedule"
        @change="apply"
      />
      <span>{{ t('search.budgetTo') }}</span>
      <input
        v-model.number="max"
        type="number"
        min="0"
        inputmode="numeric"
        :aria-label="t('search.maxPrice')"
        :placeholder="t('search.max')"
        class="price"
        @input="schedule"
        @change="apply"
      />
    </div>
    <p v-if="errorKey" role="alert" class="m-0 mt-2 text-sm text-red-700">{{ t(errorKey) }}</p>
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
