<script setup lang="ts">
import { ref } from 'vue'
import StepAnnonce from '@/components/listing/StepAnnonce.vue'
import StepLocationSearch from '@/components/listing/StepLocationSearch.vue'
import StepLocation from '@/components/listing/StepLocation.vue'
import StepPhotos from '@/components/listing/StepPhotos.vue'
import StepEquipements from '@/components/listing/StepEquipements.vue'
import StepDetails from '@/components/listing/StepDetails.vue'
import StepPricing from '@/components/listing/StepPricing.vue'
import StepSummary from '@/components/listing/StepSummary.vue'
import ListingStepper from '@/components/listing/ListingStepper.vue'
import { createListing } from '@/service/listingService'
import { useRouter } from 'vue-router'
import { DEFAULT_CURRENCY, DEFAULT_LAT, DEFAULT_LNG } from '@/utils/market'

interface ListingForm {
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

const router = useRouter()
const step = ref(1)
const totalSteps = 8
const canContinue = ref(false)
const isPublishing = ref(false)
const publishFeedback = ref<{ type: 'success' | 'error'; message: string } | null>(null)

const listing = ref<ListingForm>({
  title: '',
  description: '',
  country: '',
  countryCode: '',
  city: '',
  state: '',
  address: '',
  postalCode: '',
  complement: '',
  lat: DEFAULT_LAT,
  lng: DEFAULT_LNG,
  photos: [],
  amenities: [],
  maxGuests: 1,
  bedrooms: 0,
  beds: 1,
  bathrooms: 0.5,
  pricePerNight: 0,
  cleaningFee: 0,
  currency: DEFAULT_CURRENCY,
  minNights: 1,
  maxNights: 30,
  unavailableDates: [],
  specialPrices: [],
})

function mergeListingUpdate(payload: Partial<ListingForm>) {
  listing.value = {
    ...listing.value,
    ...payload,
  }
}

function extractApiErrorMessage(error: unknown): string {
  const fallback = 'Une erreur est survenue lors de la publication'
  const maybeError = error as {
    response?: {
      status?: number
      data?: unknown
    }
    message?: string
  }

  const status = maybeError.response?.status
  const data = maybeError.response?.data

  if (status === 401) {
    return '[401] Session expirée. Veuillez vous reconnecter.'
  }

  if (status === 403) {
    return '[403] Accès refusé. Votre session est invalide ou vous n\'avez pas les droits pour publier.'
  }

  if (typeof data === 'string' && data.trim().length > 0) {
    return status ? `[${status}] ${data}` : data
  }

  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    const directMessage = record.message || record.error || record.detail

    if (typeof directMessage === 'string' && directMessage.trim().length > 0) {
      return status ? `[${status}] ${directMessage}` : directMessage
    }

    if (Array.isArray(record.errors) && record.errors.length > 0) {
      const first = record.errors[0]
      if (typeof first === 'string') {
        return status ? `[${status}] ${first}` : first
      }
      if (first && typeof first === 'object') {
        const firstObj = first as Record<string, unknown>
        const firstObjMessage = firstObj.message || firstObj.defaultMessage
        if (typeof firstObjMessage === 'string' && firstObjMessage.trim().length > 0) {
          return status ? `[${status}] ${firstObjMessage}` : firstObjMessage
        }
      }
    }
  }

  if (maybeError.message && maybeError.message.trim().length > 0) {
    return status ? `[${status}] ${maybeError.message}` : maybeError.message
  }

  return status ? `[${status}] ${fallback}` : fallback
}

function nextStep() {
  if (!canContinue.value) return
  step.value++
  canContinue.value = false
}

function prevStep() {
  if (step.value > 1) {
    step.value--
    canContinue.value = true
  }
}

async function handlePublish() {
  if (isPublishing.value) return

  const token = localStorage.getItem('token')
  if (!token) {
    publishFeedback.value = {
      type: 'error',
      message: 'Erreur: Vous devez vous reconnecter pour publier votre annonce.',
    }
    return
  }

  isPublishing.value = true
  publishFeedback.value = null

  try {
    const data = {
      ...listing.value,
      photos: (listing.value.photos || []).filter(Boolean),
      amenities: (listing.value.amenities || []).filter(Boolean),
      unavailableDates: (listing.value.unavailableDates || []).filter(Boolean),
      specialPrices: (listing.value.specialPrices || [])
        .filter((item) => item?.date)
        .map((item) => ({
          date: item.date,
          price: Number(item.price || 0),
        })),
      type: 'APARTMENT',
    }

    const response = await createListing(data)
    console.log('Annonce publiée avec succès:', response.data)

    publishFeedback.value = {
      type: 'success',
      message: 'Annonce publiée avec succès.',
    }
    await router.push({
      path: '/dashboard',
      query: {
        published: '1',
        listingId: String(response.data.id),
      },
    })
  } catch (error: unknown) {
    console.error('Erreur lors de la publication:', error)
    publishFeedback.value = {
      type: 'error',
      message: `Erreur: ${extractApiErrorMessage(error)}`,
    }
  } finally {
    isPublishing.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-white flex flex-col">
    <!-- CONTENU -->
    <div class="flex-1 px-6 pt-12 pb-40 overflow-y-auto">
      <!-- Step 1 : Recherche d'adresse avec autocomplete -->
      <StepLocationSearch
        v-if="step === 1"
        :model-value="listing"
        @update:modelValue="mergeListingUpdate($event)"
        @valid="canContinue = $event"
      />

      <!-- Step 2 : Précision de l'adresse -->
      <StepLocation
        v-if="step === 2"
        :model-value="listing"
        @update:modelValue="mergeListingUpdate($event)"
        @valid="canContinue = $event"
      />

      <!-- Step 3 : Photos -->
      <StepPhotos
        v-if="step === 3"
        :model-value="listing"
        @update:modelValue="mergeListingUpdate($event)"
        @valid="canContinue = $event"
      />

      <!-- Step 4 : Équipements -->
      <StepEquipements
        v-if="step === 4"
        :model-value="listing"
        @update:modelValue="mergeListingUpdate($event)"
        @valid="canContinue = $event"
      />

      <!-- Step 5 : Détails du logement -->
      <StepDetails
        v-if="step === 5"
        :model-value="listing"
        @update:modelValue="mergeListingUpdate($event)"
        @valid="canContinue = $event"
      />

      <!-- Step 6 : Prix et calendrier -->
      <StepPricing
        v-if="step === 6"
        :model-value="listing"
        @update:modelValue="mergeListingUpdate($event)"
        @valid="canContinue = $event"
      />

      <!-- Step 7 : Titre et description -->
      <StepAnnonce
        v-if="step === 7"
        :model-value="listing"
        @update:modelValue="mergeListingUpdate($event)"
        @valid="canContinue = $event"
      />

      <!-- Step 8 : Récapitulatif -->
      <StepSummary
        v-if="step === 8"
        :model-value="listing"
        :is-publishing="isPublishing"
        @update:modelValue="mergeListingUpdate($event)"
        @valid="canContinue = $event"
        @publish="handlePublish"
      />
    </div>

    <!-- FOOTER FIXE -->
    <div class="fixed bottom-0 left-0 right-0 bg-white border-t">
      <div class="px-6 py-4 space-y-3">
        <div
          v-if="publishFeedback"
          class="text-sm rounded-lg px-4 py-2"
          :class="publishFeedback.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'"
        >
          {{ publishFeedback.message }}
        </div>

        <ListingStepper :step="step" :total="totalSteps" />

        <div class="flex justify-between items-center">
          <!-- RETOUR -->
          <button v-if="step > 1" @click="prevStep" class="text-sm font-medium text-gray-600">
            Retour
          </button>

          <div></div>

          <!-- SUIVANT / PUBLIER -->
          <button
            v-if="step < totalSteps"
            @click="nextStep"
            :disabled="!canContinue"
            class="bg-black text-white px-6 py-3 rounded-full text-sm font-medium transition disabled:opacity-30"
          >
            Suivant
          </button>
          <button
            v-else
            @click="handlePublish"
            :disabled="!canContinue || isPublishing"
            class="bg-black text-white px-6 py-3 rounded-full text-sm font-medium transition disabled:opacity-30"
          >
            {{ isPublishing ? 'Publication...' : 'Publier' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
