<script setup lang="ts">
import { computed } from 'vue'
import type { PublicListingDetailResponse } from '@/service/listingService'
import { formatPrice } from '@/utils/formatPrice'
import { addDays, today, type StayResult } from '@/utils/stay'

const props = defineProps<{ listing: PublicListingDetailResponse; result: StayResult | null }>()
const arrival = defineModel<string>('arrival', { required: true })
const departure = defineModel<string>('departure', { required: true })

const minArrival = today()
const minDeparture = computed(() =>
  addDays(arrival.value || minArrival, props.listing.minNights || 1),
)

const price = (value: number) => formatPrice(value, props.listing.currency)

const nightsLabel = computed(() => {
  const stay = props.result?.stay
  if (!stay) return ''
  const nights = stay.nights > 1 ? `${stay.nights} nuits` : '1 nuit'
  return stay.regularPrice ? `${price(props.listing.pricePerNight)} x ${nights}` : nights
})
</script>

<template>
  <aside class="stay-card box-border w-full rounded-2xl p-6" aria-label="Prix du séjour">
    <p class="m-0 mb-4">
      <strong class="text-2xl font-bold">{{ price(listing.pricePerNight) }}</strong> par nuit
    </p>

    <div class="stay-dates flex flex-wrap rounded-[12px]">
      <label class="stay-date">
        Arrivée
        <input v-model="arrival" type="date" :min="minArrival" max="9999-12-31" />
      </label>
      <label class="stay-date">
        Départ
        <input v-model="departure" type="date" :min="minDeparture" max="9999-12-31" />
      </label>
    </div>

    <div role="status">
      <p v-if="!result" class="m-0 mt-4 text-gray-600">
        Choisissez vos dates pour voir le prix total.
      </p>
      <p v-else-if="result.error" class="m-0 mt-4 text-red-700">{{ result.error }}</p>
      <dl v-else-if="result.stay" class="m-0 mt-5 flex flex-col gap-2">
        <div class="flex justify-between gap-4">
          <dt>{{ nightsLabel }}</dt>
          <dd class="m-0">{{ price(result.stay.nightsPrice) }}</dd>
        </div>
        <div v-if="listing.cleaningFee" class="flex justify-between gap-4">
          <dt>Frais de ménage</dt>
          <dd class="m-0">{{ price(listing.cleaningFee) }}</dd>
        </div>
        <div class="stay-total flex justify-between gap-4 pt-3 text-lg font-bold">
          <dt>Total</dt>
          <dd class="m-0">{{ price(result.stay.total) }}</dd>
        </div>
      </dl>
    </div>

    <p class="m-0 mt-5 rounded-[12px] bg-blue-50 p-3 text-[15px]">
      La réservation en ligne arrive bientôt.
    </p>
  </aside>
</template>

<style scoped>
.stay-card {
  border: 1px solid #dddddd;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
}
.stay-dates {
  border: 1px solid #8a8a8a;
}
.stay-dates:focus-within {
  border-color: rgb(var(--v-theme-primary));
  box-shadow: 0 0 0 1px rgb(var(--v-theme-primary));
}
.stay-date {
  box-sizing: border-box;
  display: flex;
  flex: 1 1 130px;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 600;
}
.stay-date input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 28px;
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 16px; /* en dessous, l'iPhone zoome sur le champ */
  font-weight: 400;
}
.stay-total {
  border-top: 1px solid #e5e5e5;
}
</style>
