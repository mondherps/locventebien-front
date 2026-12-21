<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: {
    title: string
    description: string
    country: string
    countryCode: string
    city: string
    state: string
    address: string
    postalCode: string
    complement: string
    lat: number
    lng: number
    photos: string[]
    amenities: string[]
    maxGuests: number
    bedrooms: number
    beds: number
    bathrooms: number
    pricePerNight: number
    cleaningFee: number
    currency: string
    minNights: number
    maxNights: number
    unavailableDates: string[]
    specialPrices: { date: string; price: number }[]
  }
  isPublishing?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: typeof props.modelValue): void
  (e: 'valid', value: boolean): void
  (e: 'publish'): void
}>()

const isValid = computed(() => {
  return (
    props.modelValue.title.length > 0 &&
    props.modelValue.description.length > 0 &&
    props.modelValue.address.length > 0 &&
    props.modelValue.photos.length > 0 &&
    props.modelValue.pricePerNight > 0
  )
})

const fullAddress = computed(() => {
  const parts = [
    props.modelValue.address,
    props.modelValue.complement,
    props.modelValue.city,
    props.modelValue.state,
    props.modelValue.postalCode,
    props.modelValue.country,
  ].filter(Boolean)
  return parts.join(', ')
})

const getCurrencySymbol = (code: string) => {
  const symbols: Record<string, string> = {
    EUR: '€',
    USD: '$',
    TND: 'TND',
  }
  return symbols[code] || code
}

const getAmenityLabel = (amenity: string): string => {
  const normalizedAmenity = String(amenity || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')

  const labels: Record<string, string> = {
    // Équipements préférés des voyageurs
    wifi: 'Wi-Fi',
    tv: 'Télévision',
    kitchen: 'Cuisine',
    washing_machine: 'Lave-linge',
    free_parking: 'Parking gratuit sur place',
    paid_parking: 'Parking payant sur place',
    air_conditioning: 'Climatisation',
    workspace: 'Espace de travail dédié',

    // Équipements hors du commun
    pool: 'Piscine',
    hot_tub: 'Jacuzzi',
    patio: 'Patio',
    bbq: 'Barbecue',
    outdoor_dining: 'Espace repas en plein air',
    fire_pit: 'Brasero',
    pool_table: 'Billard',
    fireplace: 'Cheminée',
    piano: 'Piano',
    gym: 'Appareils de fitness',
    lake_access: 'Accès au lac',
    beach_access: 'Accès à la plage',
    ski_in_out: 'Accessible à skis',
    outdoor_shower: 'Douche extérieure',

    // Équipements de sécurité
    smoke_alarm: 'Détecteur de fumée',
    first_aid: 'Kit de premiers secours',
    fire_extinguisher: 'Extincteur',
    carbon_monoxide: 'Détecteur de monoxyde de carbone',

    // Compatibilité anciens IDs
    washer: 'Lave-linge',
    dryer: 'Sèche-linge',
    heating: 'Chauffage',
    parking: 'Parking gratuit',
    carbon_monoxide_alarm: 'Détecteur de monoxyde de carbone',
    first_aid_kit: 'Kit de premiers secours',
    iron: 'Fer à repasser',
    hair_dryer: 'Sèche-cheveux',
    essentials: 'Produits de base',
    shampoo: 'Shampoing',
    hangers: 'Cintres',
    bed_linens: 'Draps',
    extra_pillows: 'Oreillers supplémentaires',
    ethernet: 'Connexion Ethernet',
    laptop_workspace: 'Espace de travail pour ordinateur',
    private_entrance: 'Entrée privée',
    lock_on_bedroom: 'Verrou sur la chambre',
    pets_allowed: 'Animaux acceptés',
    smoking_allowed: 'Fumeurs acceptés',
    events_allowed: 'Événements autorisés',
    long_term_stays: 'Séjours longue durée',
  }

  if (labels[normalizedAmenity]) return labels[normalizedAmenity]

  return normalizedAmenity
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function handlePublish() {
  if (isValid.value) {
    emit('publish')
  }
}

// Émettre la validité
emit('valid', isValid.value)
</script>

<template>
  <div class="max-w-3xl mx-auto space-y-8">
    <div>
      <h1 class="text-2xl font-semibold leading-tight mb-2">Vérifiez votre annonce</h1>
      <p class="text-sm text-gray-600">
        Assurez-vous que toutes les informations sont correctes avant de publier.
      </p>
    </div>

    <!-- Titre et description -->
    <div class="border rounded-2xl p-6 space-y-4">
      <div class="text-lg font-semibold">Annonce</div>
      <div>
        <div class="text-sm text-gray-600 mb-1">Titre</div>
        <div class="text-base font-medium">{{ props.modelValue.title || 'Non défini' }}</div>
      </div>
      <div>
        <div class="text-sm text-gray-600 mb-1">Description</div>
        <div class="text-base whitespace-pre-wrap">
          {{ props.modelValue.description || 'Non définie' }}
        </div>
      </div>
    </div>

    <!-- Photos -->
    <div class="border rounded-2xl p-6 space-y-4">
      <div class="text-lg font-semibold">Photos ({{ props.modelValue.photos.length }})</div>
      <div v-if="props.modelValue.photos.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div
          v-for="(photo, index) in props.modelValue.photos"
          :key="index"
          class="aspect-square rounded-lg overflow-hidden bg-gray-100"
        >
          <img :src="photo" :alt="`Photo ${index + 1}`" class="w-full h-full object-cover" />
        </div>
      </div>
      <div v-else class="text-sm text-gray-500">Aucune photo ajoutée</div>
    </div>

    <!-- Localisation -->
    <div class="border rounded-2xl p-6 space-y-4">
      <div class="text-lg font-semibold">Localisation</div>
      <div>
        <div class="text-sm text-gray-600 mb-1">Adresse complète</div>
        <div class="text-base">{{ fullAddress }}</div>
      </div>
      <div class="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span class="text-gray-600">Coordonnées:</span>
          <span class="ml-2">{{ props.modelValue.lat.toFixed(4) }}, {{ props.modelValue.lng.toFixed(4) }}</span>
        </div>
      </div>
    </div>

    <!-- Détails du logement -->
    <div class="border rounded-2xl p-6 space-y-4">
      <div class="text-lg font-semibold">Détails du logement</div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <div class="text-sm text-gray-600">Voyageurs</div>
          <div class="text-xl font-semibold">{{ props.modelValue.maxGuests }}</div>
        </div>
        <div>
          <div class="text-sm text-gray-600">Chambres</div>
          <div class="text-xl font-semibold">{{ props.modelValue.bedrooms }}</div>
        </div>
        <div>
          <div class="text-sm text-gray-600">Lits</div>
          <div class="text-xl font-semibold">{{ props.modelValue.beds }}</div>
        </div>
        <div>
          <div class="text-sm text-gray-600">Salles de bain</div>
          <div class="text-xl font-semibold">{{ props.modelValue.bathrooms }}</div>
        </div>
      </div>
    </div>

    <!-- Équipements -->
    <div class="border rounded-2xl p-6 space-y-4">
      <div class="text-lg font-semibold">Équipements ({{ props.modelValue.amenities.length }})</div>
      <div v-if="props.modelValue.amenities.length > 0" class="flex flex-wrap gap-2">
        <span
          v-for="amenity in props.modelValue.amenities"
          :key="amenity"
          class="px-3 py-1.5 bg-gray-100 rounded-full text-sm"
        >
          {{ getAmenityLabel(amenity) }}
        </span>
      </div>
      <div v-else class="text-sm text-gray-500">Aucun équipement sélectionné</div>
    </div>

    <!-- Tarification -->
    <div class="border rounded-2xl p-6 space-y-4">
      <div class="text-lg font-semibold">Tarification</div>
      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <div class="text-sm text-gray-600 mb-1">Prix par nuit</div>
          <div class="text-2xl font-semibold">
            {{ props.modelValue.pricePerNight }} {{ getCurrencySymbol(props.modelValue.currency) }}
          </div>
        </div>
        <div>
          <div class="text-sm text-gray-600 mb-1">Frais de ménage</div>
          <div class="text-2xl font-semibold">
            {{ props.modelValue.cleaningFee }} {{ getCurrencySymbol(props.modelValue.currency) }}
          </div>
        </div>
        <div>
          <div class="text-sm text-gray-600 mb-1">Durée minimum</div>
          <div class="text-base">{{ props.modelValue.minNights }} nuit(s)</div>
        </div>
        <div>
          <div class="text-sm text-gray-600 mb-1">Durée maximum</div>
          <div class="text-base">{{ props.modelValue.maxNights }} nuit(s)</div>
        </div>
      </div>
      <div v-if="props.modelValue.specialPrices.length > 0">
        <div class="text-sm text-gray-600 mb-2">Prix spécifiques ({{ props.modelValue.specialPrices.length }} date(s))</div>
        <div class="text-sm text-gray-500">Des prix personnalisés ont été définis pour certaines dates</div>
      </div>
      <div v-if="props.modelValue.unavailableDates.length > 0">
        <div class="text-sm text-gray-600 mb-2">Dates bloquées ({{ props.modelValue.unavailableDates.length }} date(s))</div>
        <div class="text-sm text-gray-500">Certaines dates sont indisponibles à la réservation</div>
      </div>
    </div>

    <!-- Bouton de publication -->
    <div class="border-t pt-6">
      <button
        @click="handlePublish"
        :disabled="!isValid || !!props.isPublishing"
        class="w-full sm:w-auto px-8 py-4 rounded-full bg-black text-white text-base font-semibold transition disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-800"
      >
        {{ props.isPublishing ? 'Publication en cours...' : "Publier l'annonce" }}
      </button>
      <p v-if="!isValid" class="text-sm text-red-600 mt-3">
        Veuillez compléter toutes les informations obligatoires avant de publier.
      </p>
    </div>
  </div>
</template>

<style scoped>
.max-w-3xl {
  max-width: 768px;
}
</style>
