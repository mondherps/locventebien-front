<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMe } from '../service/userService'
import { getMyListings, type ListingSummary } from '../service/listingService'

const user = ref<unknown>(null)
const route = useRoute()
const router = useRouter()
const isLoadingListings = ref(false)
const listings = ref<ListingSummary[]>([])
const listingsError = ref('')

const showPublishedToast = computed(() => route.query.published === '1')
const publishedListingId = computed(() => {
  const raw = route.query.listingId
  return typeof raw === 'string' ? raw : ''
})

function formatPrice(value: number, currency: string) {
  const normalizedValue = Number(value || 0)
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency || 'EUR',
    maximumFractionDigits: 0,
  }).format(normalizedValue)
}

async function loadListings() {
  isLoadingListings.value = true
  listingsError.value = ''

  try {
    listings.value = await getMyListings()
  } catch (error) {
    console.error('Erreur chargement annonces:', error)
    listingsError.value = 'Impossible de charger vos annonces pour le moment.'
  } finally {
    isLoadingListings.value = false
  }
}

onMounted(async () => {
  try {
    user.value = await getMe()
  } catch {
    user.value = { message: 'Impossible de charger le profil utilisateur.' }
  }

  await loadListings()

  if (showPublishedToast.value) {
    setTimeout(() => {
      router.replace({ path: '/dashboard' })
    }, 3500)
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 px-6 py-10">
    <main class="max-w-6xl mx-auto">
      <div
        v-if="showPublishedToast"
        class="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
      >
        ✅ Annonce publiée avec succès
        <span v-if="publishedListingId">(ID: {{ publishedListingId }})</span>
      </div>

      <div class="flex items-center justify-between mb-8">
        <h1 class="text-2xl font-semibold">Dashboard</h1>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-white p-6 rounded-xl shadow">
          <h3 class="text-sm text-gray-500">Biens</h3>
          <p class="text-2xl font-semibold">{{ listings.length }}</p>
        </div>

        <div class="bg-white p-6 rounded-xl shadow">
          <h3 class="text-sm text-gray-500">Réservations</h3>
          <p class="text-2xl font-semibold">12</p>
        </div>

        <div class="bg-white p-6 rounded-xl shadow">
          <h3 class="text-sm text-gray-500">Revenus</h3>
          <p class="text-2xl font-semibold">4 200 €</p>
        </div>
      </div>

      <section class="mt-8">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold">Mes annonces</h2>
        </div>

        <div v-if="isLoadingListings" class="bg-white p-6 rounded-xl shadow text-sm text-gray-600">
          Chargement des annonces...
        </div>

        <div v-else-if="listingsError" class="bg-red-50 border border-red-200 p-4 rounded-xl text-sm text-red-700">
          {{ listingsError }}
        </div>

        <div v-else-if="listings.length === 0" class="bg-white p-6 rounded-xl shadow text-sm text-gray-600">
          Aucune annonce publiée pour le moment.
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <article
            v-for="listing in listings"
            :key="listing.id"
            class="bg-white rounded-xl shadow overflow-hidden border border-gray-100"
          >
            <div class="h-36 sm:h-40 bg-gray-100">
              <img
                v-if="listing.photoUrl"
                :src="listing.photoUrl"
                :alt="listing.title"
                class="w-full h-full object-contain bg-gray-50"
              />
              <div v-else class="w-full h-full flex items-center justify-center text-xs text-gray-500">
                Pas de photo
              </div>
            </div>

            <div class="p-4 space-y-2">
              <h3 class="font-semibold text-base line-clamp-1">{{ listing.title }}</h3>
              <p class="text-sm text-gray-500 line-clamp-1">{{ listing.city }}, {{ listing.country }}</p>
              <div class="flex items-center justify-between">
                <p class="text-sm font-medium">{{ formatPrice(listing.pricePerNight, listing.currency) }} / nuit</p>
                <span class="text-xs rounded-full px-2 py-1 bg-gray-100 text-gray-700">{{ listing.status }}</span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <pre class="mt-8 bg-white p-4 rounded-lg text-sm overflow-auto">{{ user }}</pre>
    </main>
  </div>
</template>
