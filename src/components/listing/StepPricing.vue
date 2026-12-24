<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  modelValue: {
    pricePerNight: number
    cleaningFee: number
    currency: string
    minNights: number
    maxNights: number
    unavailableDates: string[]
    specialPrices: { date: string; price: number }[]
  }
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: typeof props.modelValue): void
  (e: 'valid', value: boolean): void
}>()

type PricingModel = typeof props.modelValue

function updateField<K extends keyof PricingModel>(key: K, value: PricingModel[K]) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  })
}

const isValid = computed(() => {
  return (props.modelValue.pricePerNight || 0) > 0
})

const totalPreview = computed(() => {
  const nights = props.modelValue.minNights || 1
  const base = (props.modelValue.pricePerNight || 0) * nights
  const cleaning = props.modelValue.cleaningFee || 0
  return {
    nights,
    base,
    cleaning,
    total: base + cleaning,
  }
})

watch(isValid, (val) => emit('valid', val), { immediate: true })

const currentMonth = ref(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
const selectedDate = ref<string | null>(null)
const selectedPrice = ref<number | null>(null)
const dragStart = ref<string | null>(null)
const dragEnd = ref<string | null>(null)
const isDragging = ref(false)
const rangePrice = ref<number | null>(null)

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function formatDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function getRangeDates(start: string, end: string): string[] {
  const startDate = new Date(start)
  const endDate = new Date(end)
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return []
  const from = startDate <= endDate ? startDate : endDate
  const to = startDate <= endDate ? endDate : startDate
  const dates: string[] = []
  const current = new Date(from)
  while (current <= to) {
    dates.push(formatDate(current))
    current.setDate(current.getDate() + 1)
  }
  return dates
}

const monthLabel = computed(() => {
  return currentMonth.value.toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  })
})

const weeks = computed(() => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startWeekday = (firstDay.getDay() + 6) % 7 // Lundi=0

  const result: Array<Array<Date | null>> = []
  let week: Array<Date | null> = new Array(startWeekday).fill(null)

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day)
    week.push(date)
    if (week.length === 7) {
      result.push(week)
      week = []
    }
  }

  if (week.length > 0) {
    while (week.length < 7) week.push(null)
    result.push(week)
  }

  return result
})

function goPrevMonth() {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() - 1, 1)
}

function goNextMonth() {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() + 1, 1)
}

function isUnavailable(dateStr: string): boolean {
  return (props.modelValue.unavailableDates || []).includes(dateStr)
}

function getSpecialPrice(dateStr: string): number | null {
  const found = (props.modelValue.specialPrices || []).find((p) => p.date === dateStr)
  return found ? found.price : null
}

function getDisplayPrice(dateStr: string): number | null {
  const special = getSpecialPrice(dateStr)
  if (special !== null) return special
  const base = props.modelValue.pricePerNight || 0
  return base > 0 ? base : null
}

function getCurrencyDisplay(): string {
  if (props.modelValue.currency === 'EUR') return '€'
  if (props.modelValue.currency === 'USD') return '$'
  return props.modelValue.currency
}

function isPastDate(date: Date): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const compareDate = new Date(date)
  compareDate.setHours(0, 0, 0, 0)
  return compareDate < today
}

function onSelectDate(date: Date) {
  if (isPastDate(date)) return
  const dateStr = formatDate(date)
  selectedDate.value = dateStr
  const special = getSpecialPrice(dateStr)
  selectedPrice.value = special !== null ? special : null
  dragStart.value = dateStr
  dragEnd.value = dateStr
}

const selectedRange = computed(() => {
  if (!dragStart.value || !dragEnd.value) return []
  return getRangeDates(dragStart.value, dragEnd.value)
})

const hasRangeSelection = computed(() => selectedRange.value.length > 1)

function isInRange(dateStr: string): boolean {
  return selectedRange.value.includes(dateStr)
}

function onDayMouseDown(date: Date) {
  if (isPastDate(date)) return
  const dateStr = formatDate(date)
  isDragging.value = true
  dragStart.value = dateStr
  dragEnd.value = dateStr
  selectedDate.value = dateStr
  const special = getSpecialPrice(dateStr)
  selectedPrice.value = special !== null ? special : null
}

function onDayMouseEnter(date: Date) {
  if (!isDragging.value || isPastDate(date)) return
  dragEnd.value = formatDate(date)
}

function onGlobalMouseUp() {
  isDragging.value = false
  // Ne vider selectedDate que si c'est vraiment une plage (> 1 date)
  if (selectedRange.value.length > 1) {
    selectedDate.value = null
    selectedPrice.value = null
  }
}

// Support tactile mobile
function onDayTouchStart(event: TouchEvent, date: Date) {
  if (isPastDate(date)) return
  event.preventDefault()
  const dateStr = formatDate(date)
  isDragging.value = true
  dragStart.value = dateStr
  dragEnd.value = dateStr
  selectedDate.value = dateStr
  const special = getSpecialPrice(dateStr)
  selectedPrice.value = special !== null ? special : null
}

function onDayTouchMove(event: TouchEvent) {
  if (!isDragging.value) return
  event.preventDefault()
  const touch = event.touches[0]
  if (!touch) return
  const element = document.elementFromPoint(touch.clientX, touch.clientY)
  if (element && element.hasAttribute('data-date')) {
    dragEnd.value = element.getAttribute('data-date')!
  }
}

function onGlobalTouchEnd() {
  isDragging.value = false
  // Ne vider selectedDate que si c'est vraiment une plage (> 1 date)
  if (selectedRange.value.length > 1) {
    selectedDate.value = null
    selectedPrice.value = null
  }
}

function applyRangeSpecialPrice() {
  if (!hasRangeSelection.value) return
  const value = rangePrice.value || 0
  const current = props.modelValue.specialPrices || []

  if (value <= 0) {
    updateField(
      'specialPrices',
      current.filter((p) => !selectedRange.value.includes(p.date))
    )
    return
  }

  const updatedMap = new Map(current.map((p) => [p.date, p.price]))
  selectedRange.value.forEach((date) => {
    updatedMap.set(date, value)
  })

  updateField(
    'specialPrices',
    Array.from(updatedMap.entries()).map(([date, price]) => ({ date, price }))
  )
}

const rangeAvailable = computed(() => {
  if (!hasRangeSelection.value) return true
  return !selectedRange.value.some((date) => isUnavailable(date))
})

function toggleRangeAvailability() {
  setRangeAvailability(!rangeAvailable.value)
}

function setRangeAvailability(available: boolean) {
  if (!hasRangeSelection.value) return
  const current = props.modelValue.unavailableDates || []
  const rangeSet = new Set(selectedRange.value)
  const currentSet = new Set(current)

  if (available) {
    rangeSet.forEach((date) => currentSet.delete(date))
  } else {
    rangeSet.forEach((date) => currentSet.add(date))
  }

  updateField('unavailableDates', Array.from(currentSet))
}

onMounted(() => {
  window.addEventListener('mouseup', onGlobalMouseUp)
  window.addEventListener('touchend', onGlobalTouchEnd)
  window.addEventListener('touchcancel', onGlobalTouchEnd)
})

onBeforeUnmount(() => {
  window.removeEventListener('mouseup', onGlobalMouseUp)
  window.removeEventListener('touchend', onGlobalTouchEnd)
  window.removeEventListener('touchcancel', onGlobalTouchEnd)
})

function toggleAvailability() {
  if (!selectedDate.value) return
  const current = props.modelValue.unavailableDates || []
  const updated = current.includes(selectedDate.value)
    ? current.filter((d) => d !== selectedDate.value)
    : [...current, selectedDate.value]
  updateField('unavailableDates', updated)
}

function applySpecialPrice() {
  if (!selectedDate.value) return
  const value = selectedPrice.value || 0
  const current = props.modelValue.specialPrices || []

  if (value <= 0) {
    updateField(
      'specialPrices',
      current.filter((p) => p.date !== selectedDate.value)
    )
    return
  }

  const updated = current.some((p) => p.date === selectedDate.value)
    ? current.map((p) => (p.date === selectedDate.value ? { date: selectedDate.value, price: value } : p))
    : [...current, { date: selectedDate.value, price: value }]

  updateField('specialPrices', updated)
}
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-8">
    <div>
      <h1 class="text-2xl font-semibold leading-tight mb-2">Prix et calendrier</h1>
      <p class="text-sm text-gray-600">
        Définissez votre prix par nuit et ajustez les disponibilités et prix par date.
      </p>
    </div>

    <!-- Prix de base -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium mb-2" for="pricePerNight">Prix par nuit</label>
        <input
          id="pricePerNight"
          type="number"
          min="0"
          step="1"
          :value="props.modelValue.pricePerNight"
          @input="updateField('pricePerNight', Number(($event.target as HTMLInputElement).value))"
          class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
          placeholder="Ex : 80"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-medium mb-2" for="currency">Devise</label>
        <select
          id="currency"
          :value="props.modelValue.currency"
          @change="updateField('currency', ($event.target as HTMLSelectElement).value)"
          class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
        >
          <option value="EUR">EUR (€)</option>
          <option value="USD">USD ($)</option>
          <option value="TND">TND (د.ت)</option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-medium mb-2" for="cleaningFee">Frais de ménage (optionnel)</label>
        <input
          id="cleaningFee"
          type="number"
          min="0"
          step="1"
          :value="props.modelValue.cleaningFee"
          @input="updateField('cleaningFee', Number(($event.target as HTMLInputElement).value))"
          class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
          placeholder="Ex : 20"
        />
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-2" for="minNights">Séjour min (nuits)</label>
          <input
            id="minNights"
            type="number"
            min="1"
            step="1"
            :value="props.modelValue.minNights"
            @input="updateField('minNights', Number(($event.target as HTMLInputElement).value))"
            class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>
        <div>
          <label class="block text-sm font-medium mb-2" for="maxNights">Séjour max (nuits)</label>
          <input
            id="maxNights"
            type="number"
            min="1"
            step="1"
            :value="props.modelValue.maxNights"
            @input="updateField('maxNights', Number(($event.target as HTMLInputElement).value))"
            class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>
      </div>
    </div>

    <!-- Calendrier -->
    <div class="border rounded-2xl p-4 sm:p-6 space-y-3 sm:space-y-4">
      <div class="flex items-center justify-between">
        <button
          class="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-full border text-xs sm:text-sm"
          type="button"
          @click="goPrevMonth"
        >
          ←
        </button>
        <div class="text-base sm:text-lg font-semibold capitalize">{{ monthLabel }}</div>
        <button
          class="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-full border text-xs sm:text-sm"
          type="button"
          @click="goNextMonth"
        >
          →
        </button>
      </div>

      <div class="grid grid-cols-7 text-[10px] sm:text-xs text-gray-500">
        <div class="text-center">Lun</div>
        <div class="text-center">Mar</div>
        <div class="text-center">Mer</div>
        <div class="text-center">Jeu</div>
        <div class="text-center">Ven</div>
        <div class="text-center">Sam</div>
        <div class="text-center">Dim</div>
      </div>

      <div class="space-y-1.5 sm:space-y-2">
        <div v-for="(week, wIndex) in weeks" :key="wIndex" class="grid grid-cols-7 gap-1.5 sm:gap-2">
          <button
            v-for="(day, dIndex) in week"
            :key="`${wIndex}-${dIndex}`"
            type="button"
            class="h-12 sm:h-16 rounded-lg border p-1.5 sm:p-2 text-center text-xs sm:text-sm transition"
            :class="[
              !day ? 'bg-gray-50 border-transparent' : '',
              day && !isPastDate(day) ? 'hover:border-black' : '',
              day && isPastDate(day) ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : '',
              day && isInRange(formatDate(day)) ? 'bg-gray-100 border-gray-400' : '',
              day && selectedDate === formatDate(day) ? 'ring-2 ring-black' : '',
              day && isUnavailable(formatDate(day)) ? 'opacity-50 line-through' : ''
            ]"
            :disabled="!day || (day && isPastDate(day))"
            :data-date="day ? formatDate(day) : ''"
            @click="day && onSelectDate(day)"
            @mousedown.prevent="day && onDayMouseDown(day)"
            @mouseenter="day && onDayMouseEnter(day)"
            @touchstart="day && onDayTouchStart($event, day)"
            @touchmove="onDayTouchMove"
          >
            <div v-if="day" class="flex flex-col items-center gap-0.5 sm:gap-1">
              <span class="text-[10px] sm:text-xs text-gray-500">{{ day.getDate() }}</span>
              <div
                class="flex flex-col sm:flex-row items-center sm:gap-1 leading-none"
              >
                <span v-if="getDisplayPrice(formatDate(day)) !== null" class="text-xs sm:text-sm font-medium">
                  {{ getDisplayPrice(formatDate(day)) }}
                </span>
                <span v-else class="text-xs sm:text-sm font-medium">—</span>
                <span
                  v-if="getDisplayPrice(formatDate(day)) !== null"
                  class="text-[9px] sm:text-xs text-gray-500"
                >
                  {{ getCurrencyDisplay() }}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div class="text-xs text-gray-500">
        Cliquez une date pour définir un prix spécifique ou la bloquer. Glissez pour sélectionner une plage.
      </div>
    </div>

    <!-- Prévisualisation du prix total -->
    <div class="border rounded-2xl p-6 space-y-2">
      <div class="text-sm font-medium">Prévisualisation du prix total</div>
      <div class="text-sm text-gray-600">
        {{ totalPreview.nights }} nuit(s) × {{ props.modelValue.pricePerNight || 0 }}
        {{ props.modelValue.currency }}
        <span v-if="(props.modelValue.cleaningFee || 0) > 0">
          + {{ props.modelValue.cleaningFee }} {{ props.modelValue.currency }} de ménage
        </span>
      </div>
      <div class="text-lg font-semibold">
        Total estimé : {{ totalPreview.total }} {{ props.modelValue.currency }}
      </div>
      <div class="text-xs text-gray-500">
        Calculé sur le séjour minimum ({{ totalPreview.nights }} nuit(s)).
      </div>
    </div>

    <!-- Édition date sélectionnée -->
    <div v-if="selectedDate" class="border rounded-2xl p-6 space-y-4">
      <div class="text-sm font-medium">Date sélectionnée : {{ selectedDate }}</div>

      <div class="flex flex-wrap items-end gap-4">
        <div class="flex-1 min-w-[200px]">
          <label class="block text-sm font-medium mb-2" for="specialPrice">
            Prix spécifique (optionnel)
          </label>
          <input
            id="specialPrice"
            type="number"
            min="0"
            step="1"
            :value="selectedPrice ?? ''"
            @input="selectedPrice = Number(($event.target as HTMLInputElement).value)"
            class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
            placeholder="Ex : 120"
          />
        </div>

        <button
          type="button"
          class="px-4 py-3 rounded-full bg-black text-white text-sm"
          @click="applySpecialPrice"
        >
          Enregistrer le prix
        </button>

        <button
          type="button"
          class="px-4 py-3 rounded-full border text-sm"
          @click="toggleAvailability"
        >
          {{ isUnavailable(selectedDate) ? 'Marquer disponible' : 'Bloquer cette date' }}
        </button>
      </div>
    </div>

    <!-- Édition plage sélectionnée -->
    <div v-if="hasRangeSelection" class="border rounded-2xl p-6 space-y-4">
      <div class="text-sm font-medium">
        Plage sélectionnée : {{ selectedRange[0] }} → {{ selectedRange[selectedRange.length - 1] }}
        ({{ selectedRange.length }} nuit(s))
      </div>

      <div class="flex flex-wrap items-end gap-4">
        <div class="flex-1 min-w-[200px]">
          <label class="block text-sm font-medium mb-2" for="rangePrice">
            Prix spécifique pour la plage (optionnel)
          </label>
          <input
            id="rangePrice"
            type="number"
            min="0"
            step="1"
            :value="rangePrice ?? ''"
            @input="rangePrice = Number(($event.target as HTMLInputElement).value)"
            class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
            placeholder="Ex : 120"
          />
        </div>

        <button
          type="button"
          class="px-4 py-3 rounded-full bg-black text-white text-sm transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
          @click="applyRangeSpecialPrice"
        >
          Appliquer le prix à la plage
        </button>

        <!-- Toggle disponibilité -->
        <div class="flex items-center gap-3 px-4 py-3 rounded-full bg-black text-white">
          <span class="text-sm font-medium">
            {{ rangeAvailable ? 'Disponible' : 'Bloqué' }}
          </span>
          <button
            type="button"
            class="relative inline-flex h-7 w-12 items-center rounded-full bg-gray-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            @click="toggleRangeAvailability"
            role="switch"
            :aria-checked="rangeAvailable"
          >
            <span
              class="inline-block h-5 w-5 transform rounded-full shadow-sm transition-all"
              :class="rangeAvailable ? 'bg-green-500 translate-x-6' : 'bg-red-500 translate-x-1'"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.max-w-4xl {
  max-width: 896px;
}
</style>
