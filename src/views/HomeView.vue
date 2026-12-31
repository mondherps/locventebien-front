<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import HomeSearchBar from '@/components/home/HomeSearchBar.vue'
import ListingGrid from '@/components/listing/ListingGrid.vue'
import { usePublicListings } from '@/composables/usePublicListings'

// Mahdia (Tunisie), photo d'Amine Mayoufi, licence Pexels :
// https://www.pexels.com/photo/clear-sky-over-town-on-shore-13131966/
const HERO_PHOTO =
  'https://images.pexels.com/photos/13131966/pexels-photo-13131966.jpeg?auto=compress&cs=tinysrgb'

const route = useRoute()
const router = useRouter()
const {
  listings,
  loading,
  loadingMore,
  slowServer,
  failed,
  loadMoreFailed,
  hasMore,
  load,
  loadMore,
} = usePublicListings()

// Lu par les lecteurs d'écran à chaque changement
const status = computed(() => {
  if (loading.value) return 'Chargement des annonces'
  if (failed.value) return ''
  const count = listings.value.length
  return count > 1 ? `${count} annonces affichées` : `${count} annonce affichée`
})

// La ville est dans l'adresse (/?city=Sousse) : le lien se partage et le retour arrière fonctionne
const city = computed(() => (typeof route.query.city === 'string' ? route.query.city.trim() : ''))

watch(city, (value) => load(value), { immediate: true })

function search(value: string) {
  if (value === city.value) {
    load(value)
    return
  }
  router.push({ path: '/', query: value ? { city: value } : {} })
}
</script>

<template>
  <div class="-my-4 min-h-screen bg-white">
    <section
      class="hero relative box-border flex flex-col items-center justify-end gap-6 overflow-hidden px-[16px] pb-14 pt-12 sm:px-[40px]"
    >
      <img
        :src="`${HERO_PHOTO}&w=1600`"
        :srcset="`${HERO_PHOTO}&w=800 800w, ${HERO_PHOTO}&w=1600 1600w, ${HERO_PHOTO}&w=2400 2400w`"
        sizes="100vw"
        alt=""
        fetchpriority="high"
        class="absolute inset-0 h-full w-full object-cover"
      />
      <div class="absolute inset-0 bg-black/40"></div>
      <h1
        class="relative m-0 max-w-[860px] text-center text-[32px] font-bold leading-tight tracking-tight text-white sm:text-5xl"
      >
        Trouvez votre prochain logement
      </h1>
      <div class="relative flex w-full justify-center">
        <HomeSearchBar :city="city" @search="search" />
      </div>
    </section>

    <section class="mx-auto box-border max-w-[1360px] px-[16px] pb-16 pt-8 sm:px-[40px]">
      <h2 class="m-0 mb-5 text-2xl font-bold tracking-tight text-gray-900">
        {{ city ? `Logements à « ${city} »` : 'Dernières annonces' }}
      </h2>

      <p class="sr-only" role="status">{{ status }}</p>

      <v-alert v-if="slowServer" type="info" variant="tonal" density="compact" class="mb-6">
        Réveil du serveur, cela peut prendre jusqu'à 2 minutes…
      </v-alert>

      <div v-if="failed" class="flex flex-col items-start gap-4">
        <v-alert type="error" variant="tonal" density="compact">
          Impossible de charger les annonces pour le moment.
        </v-alert>
        <v-btn
          color="primary"
          variant="flat"
          rounded="pill"
          class="normal-case tracking-normal"
          @click="load(city)"
        >
          Réessayer
        </v-btn>
      </div>

      <div v-else-if="!loading && listings.length === 0" class="flex flex-col items-start gap-4">
        <p class="m-0 text-lg text-gray-900">
          {{
            city
              ? 'Aucune annonce dans cette ville pour le moment.'
              : 'Aucune annonce pour le moment.'
          }}
        </p>
        <v-btn
          v-if="city"
          to="/"
          variant="outlined"
          rounded="pill"
          class="normal-case tracking-normal"
        >
          Voir toutes les annonces
        </v-btn>
      </div>

      <ListingGrid v-else :listings="listings" :loading="loading" />

      <div v-if="hasMore && !loading" class="mt-10 flex flex-col items-center gap-4">
        <v-alert v-if="loadMoreFailed" type="error" variant="tonal" density="compact">
          La suite n'a pas pu être chargée. Réessayez.
        </v-alert>
        <v-btn
          variant="outlined"
          rounded="pill"
          size="large"
          class="normal-case tracking-normal"
          :loading="loadingMore"
          @click="loadMore"
        >
          Voir plus
        </v-btn>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  min-height: 500px;
  /* Reste lisible si la photo ne se charge pas */
  background-color: #1f2f40;
}
</style>
