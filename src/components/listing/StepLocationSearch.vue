<script setup lang="ts">
import { ref, watch } from 'vue'
import api from '@/service/axios'
import LocationMap from './LocationMap.vue'
import { DEFAULT_LAT, DEFAULT_LNG } from '@/utils/market'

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

// Réponse de POST /api/geocode (GeocodeResponse côté backend)
interface GeocodeResult {
  lat?: number
  lng?: number
  fullAddress?: string
  address?: string
  city?: string
  state?: string
  postalCode?: string
  country?: string
  countryCode?: string
}

const searchQuery = ref('')
const suggestions = ref<GeocodeResult[]>([])
const showSuggestions = ref(false)
const isSearching = ref(false)

// Centre par défaut : Tunis
const mapCenter = ref({
  lat: props.modelValue.lat || DEFAULT_LAT,
  lng: props.modelValue.lng || DEFAULT_LNG
})

// Gérer le clic sur la carte
async function onMapPositionUpdate(lat: number, lng: number) {
  console.log('Clic sur la carte:', lat, lng)
  mapCenter.value = { lat, lng }
  
  // Reverse geocoding : récupérer l'adresse depuis les coordonnées
  try {
    isSearching.value = true
    const { data } = await api.post('/api/geocode', { lat, lng })
    console.log('Réponse complète du backend:', data)
    
    if (data) {
      console.log('Données extraites:', {
        address: data.address,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country,
        countryCode: data.countryCode,
      })
      
      // Mettre à jour le champ de recherche avec l'adresse complète
      searchQuery.value = data.fullAddress || `${data.address}, ${data.city}, ${data.country}`
      
      console.log('Émission de update:modelValue avec:', {
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        postalCode: data.postalCode || '',
        country: data.country || '',
        countryCode: data.countryCode || '',
      })
      
      // Remplir automatiquement tous les champs
      emit('update:modelValue', {
        ...props.modelValue,
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        postalCode: data.postalCode || '',
        country: data.country || '',
        countryCode: data.countryCode || '',
        lat: data.lat || lat,
        lng: data.lng || lng,
      })
      
      // Activer le bouton suivant
      emit('valid', true)
    }
  } catch (error) {
    console.error('Erreur lors du reverse geocoding:', error)
  } finally {
    isSearching.value = false
  }
}

// Recherche avec autocomplete
let searchTimeout: ReturnType<typeof setTimeout> | undefined
watch(searchQuery, async (query) => {
  if (!query || query.length < 3) {
    suggestions.value = []
    showSuggestions.value = false
    return
  }

  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    isSearching.value = true
    try {
      const { data } = await api.post<GeocodeResult>('/api/geocode', { address: query })
      if (data) {
        console.log('Données reçues:', data) // Debug
        suggestions.value = [data]
        showSuggestions.value = true
      }
    } catch (error) {
      console.error('Erreur de géocodage:', error)
      suggestions.value = []
    } finally {
      isSearching.value = false
    }
  }, 300)
})

function selectAddress(suggestion: GeocodeResult) {
  console.log('Adresse sélectionnée:', suggestion) // Debug
  
  // Afficher l'adresse complète dans le champ de recherche
  searchQuery.value = suggestion.fullAddress || `${suggestion.address}, ${suggestion.city}, ${suggestion.country}`
  
  // Remplir TOUS les champs du formulaire
  emit('update:modelValue', {
    ...props.modelValue,
    address: suggestion.address || '',
    city: suggestion.city || '',
    state: suggestion.state || '',
    postalCode: suggestion.postalCode || '',
    country: suggestion.country || '',
    countryCode: suggestion.countryCode || '',
    complement: props.modelValue.complement || '', // Garder le complément s'il existe
    lat: suggestion.lat || DEFAULT_LAT,
    lng: suggestion.lng || DEFAULT_LNG,
  })

  // Mettre à jour la carte
  mapCenter.value = {
    lat: suggestion.lat || DEFAULT_LAT,
    lng: suggestion.lng || DEFAULT_LNG
  }

  showSuggestions.value = false
  
  // Activer le bouton suivant dès qu'une adresse est sélectionnée
  emit('valid', true)
}

// Validation : activer le bouton si une adresse a été choisie (champ non vide)
watch(() => props.modelValue.city, (city) => {
  // Si on a au moins une ville, c'est qu'une adresse a été sélectionnée
  emit('valid', !!(city && city.length > 0))
}, { immediate: true })
</script>

<template>
  <div class="relative h-full w-full flex flex-col">
    <!-- HEADER -->
    <div class="px-6 pt-8 pb-4 bg-white z-10">
      <h1 class="text-3xl font-semibold mb-2">Où est situé votre logement&nbsp;?</h1>
      <p class="text-sm text-gray-600">
        Votre adresse est uniquement communiquée aux voyageurs une fois leur réservation effectuée.
      </p>
    </div>

    <!-- CARTE INTERACTIVE (en fond) -->
    <div class="flex-1 relative">
      <!-- Carte interactive Leaflet -->
      <div class="absolute inset-0">
        <LocationMap
          :lat="mapCenter.lat"
          :lng="mapCenter.lng"
          @update:position="onMapPositionUpdate"
        />
      </div>

      <!-- CHAMP DE RECHERCHE FLOTTANT -->
      <div class="absolute top-8 left-1/2 transform -translate-x-1/2 w-full max-w-lg px-6 z-10 pointer-events-none">
        <div class="bg-white rounded-xl shadow-lg pointer-events-auto">
          <div class="p-4">
            <div class="flex items-center gap-3">
              <!-- Icône localisation -->
              <div class="text-gray-400 flex-shrink-0">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 16 16" 
                  class="w-5 h-5 fill-current"
                  aria-hidden="true"
                >
                  <path d="M8 .5C4.96.5 2.5 3 2.5 6s1.83 6.08 5.5 9.25C11.67 12.08 13.5 9 13.5 6A5.5 5.5 0 0 0 8 .5zM8 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/>
                </svg>
              </div>

              <!-- Input -->
              <div class="flex-1">
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Saisissez votre adresse"
                  class="w-full text-base outline-none"
                  autocomplete="off"
                  @focus="showSuggestions = true"
                />
              </div>

              <!-- Loader -->
              <div v-if="isSearching" class="flex-shrink-0">
                <svg class="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            </div>

            <!-- Suggestions -->
            <div v-if="showSuggestions && suggestions.length > 0" class="mt-3 border-t pt-3">
              <button
                v-for="(suggestion, index) in suggestions"
                :key="index"
                @click="selectAddress(suggestion)"
                class="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-lg transition"
              >
                <div class="text-sm font-medium">{{ suggestion.address }}</div>
                <div class="text-xs text-gray-500">
                  {{ suggestion.postalCode ? suggestion.postalCode + ' ' : '' }}{{ suggestion.city }}{{ suggestion.state ? ', ' + suggestion.state : '' }}
                </div>
                <div class="text-xs text-gray-400">{{ suggestion.country }}</div>
              </button>
            </div>
          </div>

          <div class="px-4 pb-3 text-xs text-gray-500">
            {{ isSearching ? 'Recherche en cours...' : 'Saisissez une adresse ou cliquez sur la carte' }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Animation pour les suggestions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* S'assurer que la carte prend toute la hauteur */
:deep(.location-map-container) {
  height: 100%;
}

:deep(.location-map) {
  height: 100%;
}
</style>
