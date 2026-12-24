<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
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
    lat: number
    lng: number
  }
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: typeof props.modelValue): void
  (e: 'valid', value: boolean): void
}>()

function updateField(key: keyof typeof props.modelValue, value: string | number) {
  const updated = Object.assign({}, props.modelValue, { [key]: value })
  console.log(`Emitting update:modelValue for ${key}:`, updated)
  emit('update:modelValue', updated)
}

const isValid = computed(() => {
  return (
    (props.modelValue.countryCode || '').length > 0 &&
    (props.modelValue.city || '').length > 0 &&
    (props.modelValue.address || '').length > 0
  )
})

watch(isValid, (val) => emit('valid', val), { immediate: true })

const lat = ref(props.modelValue.lat || 48.8566)
const lng = ref(props.modelValue.lng || 2.3522)

onMounted(() => {
  console.log('StepLocation mounted avec props.modelValue:', props.modelValue)
  if (props.modelValue.lat && props.modelValue.lng) {
    lat.value = props.modelValue.lat
    lng.value = props.modelValue.lng
  }
})

watch(() => props.modelValue, (newVal) => {
  console.log('StepLocation props.modelValue updated:', newVal)
}, { deep: true })

function onMapPositionUpdate(newLat: number, newLng: number) {
  lat.value = newLat
  lng.value = newLng
  emit('update:modelValue', {
    ...props.modelValue,
    lat: newLat,
    lng: newLng,
  })
  reverseGeocode(newLat, newLng)
}

async function reverseGeocode(lat: number, lng: number) {
  try {
    console.log('reverseGeocode appelé avec lat:', lat, 'lng:', lng)
    const url = '/api/geocode'
    const { data } = await api.post(url, { lat, lng })
    console.log('Réponse API reverse geocode:', data)
    if (data) {
      const updatedData = {
        country: data.country || '',
        countryCode: data.countryCode || '',
        city: data.city || '',
        state: data.state || '',
        // Toujours utiliser l'adresse du backend
        address: data.address || '',
        postalCode: data.postalCode || '',
        lat: lat,
        lng: lng,
      }
      console.log('Mise à jour des champs avec:', updatedData)
      // Émettre un seul update avec tous les changements
      emit('update:modelValue', {
        ...props.modelValue,
        ...updatedData,
      })
    }
  } catch (e) {
    console.error('Erreur de géocodage:', e)
  }
}

const countries = [
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Allemagne' },
  { code: 'IT', name: 'Italie' },
  { code: 'ES', name: 'Espagne' },
  { code: 'US', name: 'États-Unis' },
  // ... (compléter avec la liste complète si besoin)
]
</script>

<template>
  <div class="max-w-xl mx-auto space-y-6">
    <div>
      <h1 class="text-2xl font-semibold leading-tight mb-2">Confirmez votre adresse</h1>
      <p class="text-sm text-gray-600">
        Votre adresse est uniquement communiquée aux voyageurs une fois leur réservation effectuée.
      </p>
    </div>

    <!-- ADRESSE / VOIE -->
    <div>
      <label class="block text-sm font-medium mb-2" for="address">Adresse</label>
      <input
        id="address"
        :value="props.modelValue.address"
        @input="updateField('address', ($event.target as HTMLInputElement).value)"
        placeholder="Ex : 12 rue de Paris"
        class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
        autocomplete="off"
        required
      />
    </div>

    <!-- COMPLÉMENT D'ADRESSE -->
    <div>
      <label class="block text-sm font-medium mb-2" for="complement">
        Appartement, étage, immeuble (facultatif)
      </label>
      <input
        id="complement"
        :value="props.modelValue.complement"
        @input="updateField('complement', ($event.target as HTMLInputElement).value)"
        placeholder="Complément d'adresse"
        class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
        autocomplete="off"
      />
    </div>

    <!-- VILLE -->
    <div>
      <label class="block text-sm font-medium mb-2" for="city">Ville</label>
      <input
        id="city"
        :value="props.modelValue.city"
        @input="updateField('city', ($event.target as HTMLInputElement).value)"
        placeholder="Ville"
        class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
        autocomplete="off"
        required
      />
    </div>

    <!-- ÉTAT / PROVINCE et CODE POSTAL -->
    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium mb-2" for="state">Province/État (facultatif)</label>
        <input
          id="state"
          :value="props.modelValue.state"
          @input="updateField('state', ($event.target as HTMLInputElement).value)"
          placeholder="État"
          class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
          autocomplete="off"
        />
      </div>

      <div>
        <label class="block text-sm font-medium mb-2" for="postalCode">Code postal (facultatif)</label>
        <input
          id="postalCode"
          :value="props.modelValue.postalCode"
          @input="updateField('postalCode', ($event.target as HTMLInputElement).value)"
          placeholder="Code postal"
          class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
          autocomplete="off"
        />
      </div>
    </div>

    <!-- PAYS / RÉGION -->
    <div>
      <label class="block text-sm font-medium mb-2" for="countryCode">Pays/région</label>
      <select
        id="countryCode"
        :value="props.modelValue.countryCode"
        @change="updateField('countryCode', ($event.target as HTMLSelectElement).value)"
        class="w-full border rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-black"
      >
        <option value="">Sélectionner un pays</option>
        <option v-for="c in countries" :key="c.code" :value="c.code">{{ c.name }}</option>
      </select>
    </div>

    <!-- MAP INTERACTIVE -->
    <div class="mt-6">
      <p class="text-sm font-medium mb-3">Ajustez l'emplacement si nécessaire</p>
      <div class="rounded-lg overflow-hidden border">
        <LocationMap
          :lat="lat"
          :lng="lng"
          @update:position="onMapPositionUpdate"
        />
      </div>
      <p class="text-xs text-gray-500 mt-2">
        Déplacez le marqueur pour préciser l'emplacement exact
      </p>
    </div>
  </div>
</template>

<style scoped>
.max-w-xl {
  max-width: 600px;
}
</style>
