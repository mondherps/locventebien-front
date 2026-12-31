<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PublicListingResponse } from '@/service/listingService'
import { formatPrice } from '@/utils/formatPrice'
import { countNights } from '@/utils/stay'

const props = defineProps<{ listing: PublicListingResponse; from?: string; to?: string }>()

// Une photo peut disparaître au redémarrage du serveur : on affiche alors un emplacement neutre
const photoFailed = ref(false)

const guests = computed(() => {
  const count = props.listing.maxGuests
  if (!count) return ''
  return count > 1 ? `${count} voyageurs` : '1 voyageur'
})

// Les dates cherchées sont déjà remplies sur la page de l'annonce
const link = computed(() => ({
  path: `/listings/${props.listing.id}`,
  query: props.from && props.to ? { from: props.from, to: props.to } : {},
}))

const total = computed(() => {
  const { totalPrice, currency } = props.listing
  if (totalPrice == null || !props.from || !props.to) return ''
  const nights = countNights(props.from, props.to)
  const amount = formatPrice(totalPrice, currency)
  return nights > 1 ? `Total ${amount} pour ${nights} nuits` : `Total ${amount} pour 1 nuit`
})
</script>

<template>
  <router-link :to="link" class="card block text-gray-900 no-underline">
    <div class="photo mb-3 overflow-hidden rounded-2xl bg-gray-100">
      <img
        v-if="listing.photoUrl && !photoFailed"
        :src="listing.photoUrl"
        alt=""
        loading="lazy"
        decoding="async"
        class="block h-full w-full object-cover"
        @error="photoFailed = true"
      />
      <div v-else class="flex h-full items-center justify-center text-gray-500">
        <v-icon icon="mdi-home-outline" size="48" />
      </div>
    </div>
    <h3 class="m-0 text-base font-semibold">{{ listing.city }}, {{ listing.country }}</h3>
    <p class="m-0 line-clamp-1 text-gray-600">{{ listing.title }}</p>
    <p v-if="guests" class="m-0 text-gray-600">{{ guests }}</p>
    <p class="m-0 mt-1">
      <strong class="font-bold">{{ formatPrice(listing.pricePerNight, listing.currency) }}</strong>
      par nuit
    </p>
    <p v-if="total" class="m-0 text-gray-600">{{ total }}</p>
  </router-link>
</template>

<style scoped>
.photo {
  aspect-ratio: 64 / 61;
}
.photo img {
  transition: transform 0.3s ease;
}
.card:hover .photo img {
  transform: scale(1.03);
}
.card:focus-visible {
  outline: 3px solid rgb(var(--v-theme-primary));
  outline-offset: 4px;
  border-radius: 16px;
}
@media (prefers-reduced-motion: reduce) {
  .photo img {
    transition: none;
  }
}
</style>
