<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import MessagePage from '@/components/layout/MessagePage.vue'
import ListingAmenities from '@/components/listing/ListingAmenities.vue'
import ListingGallery from '@/components/listing/ListingGallery.vue'
import StayPriceCard from '@/components/listing/StayPriceCard.vue'
import { usePublicListing } from '@/composables/usePublicListing'
import { formatPrice } from '@/utils/formatPrice'
import { readSearch } from '@/utils/search'
import { computeStay } from '@/utils/stay'

const TYPES: Record<string, string> = {
  APARTMENT: 'Appartement',
  HOUSE: 'Maison',
  STUDIO: 'Studio',
}

const route = useRoute()
const { listing, notFound, failed, slowServer, load } = usePublicListing()

const id = computed(() => String(route.params.id))
const arrival = ref('')
const departure = ref('')
const priceCard = ref<HTMLElement | null>(null)

watch(
  id,
  (value) => {
    // Dates de la recherche d'où l'on vient (/listings/8?from=…&to=…)
    const { from, to } = readSearch(route.query)
    arrival.value = from
    departure.value = to
    load(value)
  },
  { immediate: true },
)

// Retour vers la recherche d'où l'on vient (/?city=Lyon), sinon vers l'accueil
const previousPage = window.history.state?.back
const backTo =
  typeof previousPage === 'string' && previousPage.startsWith('/?') ? previousPage : '/'

const result = computed(() =>
  listing.value && arrival.value && departure.value
    ? computeStay(listing.value, arrival.value, departure.value)
    : null,
)

const capacity = computed(() => {
  // En français, le pluriel commence à 2 : « 1,5 salle de bain »
  const count = (value: number | null | undefined, one: string, many: string) =>
    value ? `${value.toLocaleString('fr-FR')} ${value >= 2 ? many : one}` : ''
  const item = listing.value
  return [
    count(item?.maxGuests, 'voyageur', 'voyageurs'),
    count(item?.bedrooms, 'chambre', 'chambres'),
    count(item?.beds, 'lit', 'lits'),
    count(item?.bathrooms, 'salle de bain', 'salles de bain'),
  ]
    .filter(Boolean)
    .join(', ')
})

const place = computed(() =>
  [listing.value?.city, listing.value?.state, listing.value?.country].filter(Boolean).join(', '),
)

const barPrice = computed(() => {
  if (!listing.value) return { amount: '', detail: '' }
  const { currency, pricePerNight } = listing.value
  const stay = result.value?.stay
  return stay
    ? {
        amount: formatPrice(stay.total, currency),
        detail: stay.nights > 1 ? `pour ${stay.nights} nuits` : 'pour 1 nuit',
      }
    : { amount: formatPrice(pricePerNight, currency), detail: 'par nuit' }
})

function showPriceCard() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  priceCard.value?.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
}
</script>

<template>
  <MessagePage
    v-if="notFound"
    title="Annonce introuvable"
    message="Cette annonce n'existe pas ou n'est plus disponible."
  />

  <div v-else class="-my-4 min-h-screen bg-white text-gray-900">
    <div
      v-if="!listing"
      class="mx-auto box-border flex max-w-[1200px] flex-col items-start gap-4 px-[16px] py-8 sm:px-[40px]"
    >
      <template v-if="failed">
        <v-alert type="error" variant="tonal" density="compact">
          Impossible de charger cette annonce pour le moment.
        </v-alert>
        <v-btn
          color="primary"
          variant="flat"
          rounded="pill"
          class="normal-case tracking-normal"
          @click="load(id)"
        >
          Réessayer
        </v-btn>
      </template>
      <template v-else>
        <p class="sr-only" role="status">Chargement de l'annonce</p>
        <v-alert
          v-if="slowServer"
          type="info"
          variant="tonal"
          density="compact"
          class="w-full flex-none"
        >
          Réveil du serveur, cela peut prendre jusqu'à 2 minutes…
        </v-alert>
        <div class="h-8 w-2/3 rounded bg-gray-200 motion-safe:animate-pulse"></div>
        <div
          class="h-[280px] w-full rounded-2xl bg-gray-200 motion-safe:animate-pulse md:h-[460px]"
        ></div>
      </template>
    </div>

    <template v-else>
      <article
        class="mx-auto box-border flex max-w-[1200px] flex-col pb-14 md:px-[40px] md:pt-5"
      >
        <!-- Sur téléphone, les photos passent avant le titre -->
        <header class="px-[16px] pt-[12px] md:px-[0px] md:pt-[0px]">
          <router-link
            :to="backTo"
            class="inline-flex min-h-[44px] items-center font-semibold text-primary no-underline"
          >
            Retour aux annonces
          </router-link>
          <h1
            class="m-0 mt-1 break-words text-[26px] font-bold leading-tight tracking-tight md:text-[34px]"
          >
            {{ listing.title }}
          </h1>
          <p class="m-0 mb-6 mt-1 text-gray-600">
            {{ TYPES[listing.type] ?? 'Logement' }} à {{ listing.city }}, {{ listing.country }}
          </p>
        </header>
        <div class="max-md:-order-1 md:mb-8">
          <ListingGallery :key="listing.id" :photos="listing.photos" :title="listing.title" />
        </div>

        <div
          class="grid grid-cols-1 items-start gap-x-16 gap-y-8 px-[16px] md:px-[0px] lg:grid-cols-[minmax(0,1fr)_340px]"
        >
          <div class="min-w-0">
            <p v-if="capacity" class="m-0 mb-7 text-lg font-semibold">{{ capacity }}</p>

            <section v-if="listing.description" class="detail-section">
              <h2>Le logement</h2>
              <p class="m-0 max-w-[62ch] whitespace-pre-line break-words">
                {{ listing.description }}
              </p>
            </section>

            <section v-if="listing.amenities.length" class="detail-section">
              <h2>Équipements</h2>
              <ListingAmenities :key="listing.id" :amenities="listing.amenities" />
            </section>

            <section class="detail-section">
              <h2>Où se trouve le logement</h2>
              <p class="m-0">{{ place }}</p>
              <p class="m-0 mt-1 text-gray-600">
                L'adresse exacte n'est pas affichée publiquement.
              </p>
            </section>
          </div>

          <div ref="priceCard" class="lg:sticky lg:top-[96px]">
            <StayPriceCard
              v-model:arrival="arrival"
              v-model:departure="departure"
              :listing="listing"
              :result="result"
            />
          </div>
        </div>
      </article>

      <div
        class="price-bar sticky bottom-0 z-10 flex items-center justify-between gap-4 bg-white px-[16px] py-3 sm:px-[40px] lg:hidden"
      >
        <span>
          <strong class="text-lg font-bold">{{ barPrice.amount }}</strong> {{ barPrice.detail }}
        </span>
        <v-btn
          color="primary"
          variant="flat"
          rounded="pill"
          size="large"
          class="normal-case tracking-normal"
          @click="showPriceCard"
        >
          Choisir les dates
        </v-btn>
      </div>
    </template>
  </div>
</template>

<style scoped>
.detail-section {
  border-top: 1px solid #e5e5e5;
  padding: 32px 0;
}
.detail-section h2 {
  margin: 0 0 16px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
}
.price-bar {
  border-top: 1px solid #dddddd;
}
</style>
