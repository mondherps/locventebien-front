<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: {
    amenities: string[]
  }
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: typeof props.modelValue): void
  (e: 'valid', value: boolean): void
}>()

// Équipements préférés des voyageurs
const travelerFavorites = [
  { id: 'wifi', label: 'Wifi', icon: '📶' },
  { id: 'tv', label: 'Télévision', icon: '📺' },
  { id: 'kitchen', label: 'Cuisine', icon: '🍳' },
  { id: 'washing_machine', label: 'Lave-linge', icon: '🧺' },
  { id: 'free_parking', label: 'Parking gratuit sur place', icon: '🅿️' },
  { id: 'paid_parking', label: 'Parking payant sur place', icon: '💳' },
  { id: 'air_conditioning', label: 'Climatisation', icon: '❄️' },
  { id: 'workspace', label: 'Espace de travail dédié', icon: '💼' },
]

// Équipements hors du commun
const exceptionalAmenities = [
  { id: 'pool', label: 'Piscine', icon: '🏊' },
  { id: 'hot_tub', label: 'Jacuzzi', icon: '🛁' },
  { id: 'patio', label: 'Patio', icon: '🏡' },
  { id: 'bbq', label: 'Barbecue', icon: '🍖' },
  { id: 'outdoor_dining', label: 'Espace repas en plein air', icon: '🍽️' },
  { id: 'fire_pit', label: 'Brasero', icon: '🔥' },
  { id: 'pool_table', label: 'Billard', icon: '🎱' },
  { id: 'fireplace', label: 'Cheminée', icon: '🪵' },
  { id: 'piano', label: 'Piano', icon: '🎹' },
  { id: 'gym', label: 'Appareils de fitness', icon: '🏋️' },
  { id: 'lake_access', label: 'Accès au lac', icon: '🏞️' },
  { id: 'beach_access', label: 'Accès à la plage', icon: '🏖️' },
  { id: 'ski_in_out', label: 'Accessible à skis', icon: '⛷️' },
  { id: 'outdoor_shower', label: 'Douche extérieure', icon: '🚿' },
]

// Équipements de sécurité
const safetyEquipment = [
  { id: 'smoke_alarm', label: 'Détecteur de fumée', icon: '🚨' },
  { id: 'first_aid', label: 'Kit de premiers secours', icon: '🩹' },
  { id: 'fire_extinguisher', label: 'Extincteur', icon: '🧯' },
  { id: 'carbon_monoxide', label: 'Détecteur de monoxyde de carbone', icon: '⚠️' },
]

function toggleAmenity(amenityId: string) {
  const currentAmenities = props.modelValue.amenities || []
  const newAmenities = currentAmenities.includes(amenityId)
    ? currentAmenities.filter(id => id !== amenityId)
    : [...currentAmenities, amenityId]
  
  emit('update:modelValue', {
    ...props.modelValue,
    amenities: newAmenities,
  })
}

function isSelected(amenityId: string): boolean {
  return (props.modelValue.amenities || []).includes(amenityId)
}

const isValid = computed(() => {
  return (props.modelValue.amenities || []).length > 0
})

// Émettre l'état de validation
import { watch } from 'vue'
watch(isValid, (val) => emit('valid', val), { immediate: true })
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-8">
    <!-- Section 1 : Équipements préférés -->
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-semibold leading-tight mb-2">
          Qu'en est-il de ces équipements préférés des voyageurs ?
        </h1>
        <p class="text-sm text-gray-600">
          Vous pourrez ajouter d'autres équipements après avoir publié votre annonce.
        </p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
        <button
          v-for="(amenity, index) in travelerFavorites"
          :key="amenity.id"
          @click="toggleAmenity(amenity.id)"
          :class="[
            'flex flex-col items-start p-6 rounded-xl transition-all duration-200',
            'hover:border-gray-900 hover:shadow-md',
            'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
            isSelected(amenity.id)
              ? 'border-2 border-gray-900 bg-gray-50'
              : 'amenity-border bg-white'
          ]"
          type="button"
          role="checkbox"
          :aria-checked="isSelected(amenity.id)"
          :style="{ animationDelay: `${index * 50}ms` }"
        >
          <div class="text-3xl mb-3">{{ amenity.icon }}</div>
          <div class="text-left">
            <div class="text-sm font-medium text-gray-900">{{ amenity.label }}</div>
          </div>
          <div
            v-if="isSelected(amenity.id)"
            class="absolute top-4 right-4 w-6 h-6 bg-black rounded-full flex items-center justify-center"
          >
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </button>
      </div>
    </div>

    <!-- Section 2 : Équipements hors du commun -->
    <div class="space-y-6 pt-4 border-t">
      <div>
        <h2 class="text-2xl font-semibold leading-tight mb-2">
          Possédez-vous des équipements hors du commun ?
        </h2>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
        <button
          v-for="(amenity, index) in exceptionalAmenities"
          :key="amenity.id"
          @click="toggleAmenity(amenity.id)"
          :class="[
            'flex flex-col items-start p-6 rounded-xl transition-all duration-200',
            'hover:border-gray-900 hover:shadow-md',
            'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
            isSelected(amenity.id)
              ? 'border-2 border-gray-900 bg-gray-50'
              : 'amenity-border bg-white'
          ]"
          type="button"
          role="checkbox"
          :aria-checked="isSelected(amenity.id)"
          :style="{ animationDelay: `${(travelerFavorites.length + index) * 50}ms` }"
        >
          <div class="text-3xl mb-3">{{ amenity.icon }}</div>
          <div class="text-left">
            <div class="text-sm font-medium text-gray-900">{{ amenity.label }}</div>
          </div>
          <div
            v-if="isSelected(amenity.id)"
            class="absolute top-4 right-4 w-6 h-6 bg-black rounded-full flex items-center justify-center"
          >
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </button>
      </div>
    </div>

    <!-- Section 3 : Équipements de sécurité -->
    <div class="space-y-6 pt-4 border-t">
      <div>
        <h2 class="text-2xl font-semibold leading-tight mb-2">
          Possédez-vous ces équipements de sécurité ?
        </h2>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
        <button
          v-for="(amenity, index) in safetyEquipment"
          :key="amenity.id"
          @click="toggleAmenity(amenity.id)"
          :class="[
            'flex flex-col items-start p-6 rounded-xl transition-all duration-200',
            'hover:border-gray-900 hover:shadow-md',
            'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
            isSelected(amenity.id)
              ? 'border-2 border-gray-900 bg-gray-50'
              : 'amenity-border bg-white'
          ]"
          type="button"
          role="checkbox"
          :aria-checked="isSelected(amenity.id)"
          :style="{ animationDelay: `${(travelerFavorites.length + exceptionalAmenities.length + index) * 50}ms` }"
        >
          <div class="text-3xl mb-3">{{ amenity.icon }}</div>
          <div class="text-left">
            <div class="text-sm font-medium text-gray-900">{{ amenity.label }}</div>
          </div>
          <div
            v-if="isSelected(amenity.id)"
            class="absolute top-4 right-4 w-6 h-6 bg-black rounded-full flex items-center justify-center"
          >
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </button>
      </div>
    </div>

    <!-- Compteur -->
    <div class="text-center text-sm text-gray-500 pt-4 border-t">
      {{ (modelValue.amenities || []).length }} équipement(s) sélectionné(s)
    </div>
  </div>
</template>

<style scoped>
.max-w-4xl {
  max-width: 896px;
}

button {
  position: relative;
  min-height: 120px;
}

.amenity-border {
  border: 1px solid #dddddd;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

button {
  animation: fadeInUp 0.3s ease-out forwards;
  opacity: 0;
}
</style>
