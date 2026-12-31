<script setup lang="ts">
import type { PublicListingResponse } from '@/service/listingService'
import ListingCard from '@/components/listing/ListingCard.vue'

defineProps<{ listings: PublicListingResponse[]; loading: boolean; from?: string; to?: string }>()
</script>

<template>
  <div class="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4" :aria-busy="loading">
    <template v-if="loading">
      <div v-for="n in 4" :key="n" class="skeleton motion-safe:animate-pulse" aria-hidden="true">
        <div class="skeleton-photo mb-3 rounded-2xl bg-gray-200"></div>
        <div class="mb-2 h-4 w-1/2 rounded bg-gray-200"></div>
        <div class="h-4 w-3/4 rounded bg-gray-200"></div>
      </div>
    </template>
    <template v-else>
      <ListingCard
        v-for="listing in listings"
        :key="listing.id"
        :listing="listing"
        :from="from"
        :to="to"
      />
    </template>
  </div>
</template>

<style scoped>
.skeleton-photo {
  aspect-ratio: 64 / 61;
}
</style>
