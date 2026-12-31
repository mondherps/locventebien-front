<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import MessagePage from '@/components/layout/MessagePage.vue'
import ListingAmenities from '@/components/listing/ListingAmenities.vue'
import ListingGallery from '@/components/listing/ListingGallery.vue'
import StayPriceCard from '@/components/listing/StayPriceCard.vue'
import { usePublicListing } from '@/composables/usePublicListing'
import { formatNumber, formatPrice } from '@/utils/formatPrice'
import { placeLabel } from '@/utils/places'
import { readSearch } from '@/utils/search'
import { computeStay } from '@/utils/stay'

const { t, te } = useI18n()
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
  const count = (key: string, value: number | null | undefined) =>
    value ? t(`capacity.${key}`, { n: formatNumber(value) }, value) : ''
  const item = listing.value
  return [
    count('guests', item?.maxGuests),
    count('bedrooms', item?.bedrooms),
    count('beds', item?.beds),
    count('bathrooms', item?.bathrooms),
  ]
    .filter(Boolean)
    .join(t('common.listSeparator'))
})

const typeAndPlace = computed(() => {
  if (!listing.value) return ''
  const { type, city, country } = listing.value
  return t('listing.typeAndPlace', {
    type: te(`types.${type}`, 'fr') ? t(`types.${type}`) : t('types.other'),
    place: placeLabel({ city, country }),
  })
})

const barPrice = computed(() => {
  if (!listing.value) return { amount: '', detail: '' }
  const { currency, pricePerNight } = listing.value
  const stay = result.value?.stay
  return stay
    ? {
        amount: formatPrice(stay.total, currency),
        detail: t('listing.forNights', { n: stay.nights }, stay.nights),
      }
    : { amount: formatPrice(pricePerNight, currency), detail: t('common.perNight') }
})

function showPriceCard() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  priceCard.value?.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' })
}
</script>

<template>
  <MessagePage
    v-if="notFound"
    :title="t('listing.notFoundTitle')"
    :message="t('listing.notFoundMessage')"
  />

  <div v-else class="-my-4 min-h-screen bg-white text-gray-900">
    <div
      v-if="!listing"
      class="mx-auto box-border flex max-w-[1200px] flex-col items-start gap-4 px-[16px] py-8 sm:px-[40px]"
    >
      <template v-if="failed">
        <v-alert type="error" variant="tonal" density="compact">
          {{ t('listing.failed') }}
        </v-alert>
        <v-btn
          color="primary"
          variant="flat"
          rounded="pill"
          class="normal-case tracking-normal"
          @click="load(id)"
        >
          {{ t('common.retry') }}
        </v-btn>
      </template>
      <template v-else>
        <p class="sr-only" role="status">{{ t('listing.loading') }}</p>
        <v-alert
          v-if="slowServer"
          type="info"
          variant="tonal"
          density="compact"
          class="w-full flex-none"
        >
          {{ t('common.slowServer') }}
        </v-alert>
        <div class="h-8 w-2/3 rounded bg-gray-200 motion-safe:animate-pulse"></div>
        <div
          class="h-[280px] w-full rounded-2xl bg-gray-200 motion-safe:animate-pulse md:h-[460px]"
        ></div>
      </template>
    </div>

    <template v-else>
      <article class="mx-auto box-border flex max-w-[1200px] flex-col pb-14 md:px-[40px] md:pt-5">
        <!-- Sur téléphone, les photos passent avant le titre -->
        <header class="px-[16px] pt-[12px] md:px-[0px] md:pt-[0px]">
          <router-link
            :to="backTo"
            class="inline-flex min-h-[44px] items-center font-semibold text-primary no-underline"
          >
            {{ t('listing.back') }}
          </router-link>
          <h1
            class="m-0 mt-1 break-words text-[26px] font-bold leading-tight tracking-tight md:text-[34px]"
          >
            <bdi>{{ listing.title }}</bdi>
          </h1>
          <p class="m-0 mb-6 mt-1 text-gray-600">
            {{ typeAndPlace }}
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
              <h2>{{ t('listing.about') }}</h2>
              <p class="m-0 max-w-[62ch] whitespace-pre-line break-words">
                <bdi>{{ listing.description }}</bdi>
              </p>
            </section>

            <section v-if="listing.amenities.length" class="detail-section">
              <h2>{{ t('listing.amenities') }}</h2>
              <ListingAmenities :key="listing.id" :amenities="listing.amenities" />
            </section>

            <section class="detail-section">
              <h2>{{ t('listing.where') }}</h2>
              <p class="m-0">{{ placeLabel(listing) }}</p>
              <p class="m-0 mt-1 text-gray-600">
                {{ t('listing.addressHidden') }}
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
          {{ t('listing.chooseDates') }}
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
