<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import LocationMap from './LocationMap.vue'
import api from '@/service/axios'

const props = defineProps<{
  modelValue: {
    country: string
    countryCode: string
    city: string
    state: string
    address: string
    postalCode: string
    complement: string
  }
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: typeof props.modelValue): void
  (e: 'valid', value: boolean): void
}>()

function updateField(key: keyof typeof props.modelValue, value: string) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  })
}

const isValid = computed(() => {
  return (
    (props.modelValue.countryCode || '').length > 0 &&
    (props.modelValue.city || '').length > 0 &&
    (props.modelValue.address || '').length > 0
  )
})

watch(isValid, (val) => emit('valid', val), { immediate: true })

const lat = ref(48.8566) // Paris par défaut
const lng = ref(2.3522)
let lastUpdateSource: 'form' | 'map' | null = null

function onMapPositionUpdate(newLat: number, newLng: number) {
  lat.value = newLat
  lng.value = newLng
  lastUpdateSource = 'map'
  reverseGeocode(newLat, newLng)
}

async function reverseGeocode(latitude: number, longitude: number) {
  try {
    const url = '/api/geocode'
    const { data } = await api.post(url, { lat: latitude, lng: longitude })
    if (data) {
      updateField('country', data.country || '')
      updateField('city', data.city || '')
      updateField('address', data.address || '')
      lat.value = data.lat
      lng.value = data.lng
    }
  } catch {
    // Erreur silencieuse
  }
}

watch(
  () => [props.modelValue.country, props.modelValue.city, props.modelValue.address],
  async ([country, city, address]) => {
    if (lastUpdateSource === 'map') {
      lastUpdateSource = null
      return // évite boucle infinie
    }
    if (country && city && address) {
      lastUpdateSource = 'form'
      const url = '/api/geocode'
      const { data } = await api.post(url, { address: `${address}, ${city}, ${country}` })
      if (data) {
        lat.value = data.lat
        lng.value = data.lng
        updateField('country', data.country || '')
        updateField('city', data.city || '')
        updateField('address', data.address || '')
      }
    }
  },
)

const countries = [
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Allemagne' },
  { code: 'IT', name: 'Italie' },
  { code: 'ES', name: 'Espagne' },
  { code: 'US', name: 'États-Unis' },
  // ... (compléter avec la liste complète si besoin)
]

const focus = {
  countryCode: ref(false),
  city: ref(false),
  state: ref(false),
  address: ref(false),
  postalCode: ref(false),
  complement: ref(false),
}
</script>

<template>
  <div class="max-w-xl mx-auto space-y-4">
    <h1 class="text-xl font-semibold leading-tight mb-2">Où se situe ton logement ?</h1>

    <!-- PAYS / RÉGION avec floating label -->
    <div class="relative mt-2">
      <select
        id="countryCode"
        :value="props.modelValue.countryCode"
        @change="updateField('countryCode', ($event.target as HTMLSelectElement).value)"
        @focus="focus.countryCode.value = true"
        @blur="focus.countryCode.value = false"
        class="w-full border-b py-2 text-base focus:outline-none _gpdrj5m peer placeholder-transparent"
        required
      >
        <option value="" disabled selected hidden></option>
        <option value="">Sélectionner un pays</option>
        <option v-for="c in countries" :key="c.code" :value="c.code">
          {{ c.name }} - {{ c.code }}
        </option>
      </select>
      <label
        for="countryCode"
        class="absolute left-3 text-gray-500 text-base font-normal duration-200 transform origin-[0_0] pointer-events-none transition-all"
        :class="[
          focus.countryCode.value || props.modelValue.countryCode
            ? 'top-2 translate-y-0 scale-[0.75] text-gray-500'
            : 'top-1/2 -translate-y-1/2 text-gray-500',
          'transition-[transform,color,top] ease-[cubic-bezier(0.46,0.03,0.52,0.96)]',
        ]"
      >
        Pays/région
      </label>
    </div>

    <!-- VILLE avec floating label -->
    <div class="relative mt-2">
      <input
        id="city"
        :value="props.modelValue.city"
        @input="updateField('city', ($event.target as HTMLInputElement).value)"
        @focus="focus.city.value = true"
        @blur="focus.city.value = false"
        class="w-full border-b py-2 pt-4 text-base focus:outline-none _gpdrj5m peer placeholder-transparent"
        autocomplete="off"
        required
        placeholder="Commune"
      />
      <label
        for="city"
        class="absolute left-3 text-gray-500 text-base font-normal duration-200 transform origin-[0_0] pointer-events-none transition-all"
        :class="[
          (focus.city.value || props.modelValue.city)
            ? 'top-0 scale-[0.75]'
            : 'top-4 translate-y-0',
          'transition-[transform,color,top] ease-[cubic-bezier(0.46,0.03,0.52,0.96)]',
        ]"
      >
        Commune
      </label>
    </div>

    <!-- ÉTAT / PROVINCE avec floating label -->
    <div class="relative mt-2">
      <input
        id="state"
        :value="props.modelValue.state"
        @input="updateField('state', ($event.target as HTMLInputElement).value)"
        @focus="focus.state.value = true"
        @blur="focus.state.value = false"
        class="w-full border-b py-2 text-base focus:outline-none _gpdrj5m peer placeholder-transparent"
        autocomplete="off"
        placeholder="Province, État, territoire (si applicable)"
      />
      <label
        for="state"
        class="absolute left-3 text-gray-500 text-base font-normal duration-200 transform origin-[0_0] pointer-events-none transition-all"
        :class="[
          focus.state.value || props.modelValue.state
            ? 'top-2 translate-y-0 scale-[0.75] text-gray-500'
            : 'top-1/2 -translate-y-1/2 text-gray-500',
          'transition-[transform,color,top] ease-[cubic-bezier(0.46,0.03,0.52,0.96)]',
        ]"
      >
        Province/État/territoire
      </label>
    </div>

    <!-- CODE POSTAL avec floating label -->
    <div class="relative mt-2">
      <input
        id="postalCode"
        :value="props.modelValue.postalCode"
        @input="updateField('postalCode', ($event.target as HTMLInputElement).value)"
        @focus="focus.postalCode.value = true"
        @blur="focus.postalCode.value = false"
        class="w-full border-b py-2 text-base focus:outline-none _gpdrj5m peer placeholder-transparent"
        autocomplete="off"
        placeholder="Code postal (si applicable)"
      />
      <label
        for="postalCode"
        class="absolute left-3 text-gray-500 text-base font-normal duration-200 transform origin-[0_0] pointer-events-none transition-all"
        :class="[
          focus.postalCode.value || props.modelValue.postalCode
            ? 'top-2 translate-y-0 scale-[0.75] text-gray-500'
            : 'top-1/2 -translate-y-1/2 text-gray-500',
          'transition-[transform,color,top] ease-[cubic-bezier(0.46,0.03,0.52,0.96)]',
        ]"
      >
        Code postal
      </label>
    </div>

    <!-- ADRESSE / VOIE avec floating label -->
    <div class="relative mt-2">
      <input
        id="address"
        :value="props.modelValue.address"
        @input="updateField('address', ($event.target as HTMLInputElement).value)"
        @focus="focus.address.value = true"
        @blur="focus.address.value = false"
        class="w-full border-b py-2 text-base focus:outline-none _gpdrj5m peer placeholder-transparent"
        autocomplete="off"
        required
        placeholder="Ex : 12 rue de Paris"
      />
      <label
        for="address"
        class="absolute left-3 text-gray-500 text-base font-normal duration-200 transform origin-[0_0] pointer-events-none transition-all"
        :class="[
          focus.address.value || props.modelValue.address
            ? 'top-2 translate-y-0 scale-[0.75] text-gray-500'
            : 'top-1/2 -translate-y-1/2 text-gray-500',
          'transition-[transform,color,top] ease-[cubic-bezier(0.46,0.03,0.52,0.96)]',
        ]"
      >
        Numéro et libellé de voie
      </label>
    </div>

    <!-- COMPLÉMENT D'ADRESSE avec floating label -->
    <div class="relative mt-2">
      <input
        id="complement"
        :value="props.modelValue.complement"
        @input="updateField('complement', ($event.target as HTMLInputElement).value)"
        @focus="focus.complement.value = true"
        @blur="focus.complement.value = false"
        class="w-full border-b py-2 text-base focus:outline-none _gpdrj5m peer placeholder-transparent"
        autocomplete="off"
        placeholder="Complément d'adresse"
      />
      <label
        for="complement"
        class="absolute left-3 text-gray-500 text-base font-normal duration-200 transform origin-[0_0] pointer-events-none transition-all"
        :class="[
          focus.complement.value || props.modelValue.complement
            ? 'top-2 translate-y-0 scale-[0.75] text-gray-500'
            : 'top-1/2 -translate-y-1/2 text-gray-500',
          'transition-[transform,color,top] ease-[cubic-bezier(0.46,0.03,0.52,0.96)]',
        ]"
      >
        Appartement, étage, immeuble (si applicable)
      </label>
    </div>

    <!-- MAP INTERACTIVE -->
    <div class="mt-6">
      <LocationMap :lat="lat" :lng="lng" @update:position="onMapPositionUpdate" />
      <div class="text-xs text-gray-500 mt-2">
        Centré sur {{ props.modelValue.address }}, {{ props.modelValue.city }},
        {{ props.modelValue.country }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.max-w-xl {
  max-width: 480px;
}
._gpdrj5m {
  border-radius: 8px;
  background: #fff;
  border: 1px solid #e5e5e5;
  transition: box-shadow 0.2s;
  font-family: 'Airbnb Cereal VF', 'system-ui', 'sans-serif';
}
._gpdrj5m:focus {
  box-shadow: 0 0 0 2px #e2295d33;
  border-color: #e2295d;
}
</style>
