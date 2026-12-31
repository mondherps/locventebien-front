<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import HomeSearchBar from '@/components/home/HomeSearchBar.vue'
import ListingGrid from '@/components/listing/ListingGrid.vue'
import BudgetFilter from '@/components/home/BudgetFilter.vue'
import { usePublicListings } from '@/composables/usePublicListings'
import {
  datesLabel,
  guestsLabel,
  readSearch,
  toSearchParams,
  toSearchQuery,
  type SearchCriteria,
} from '@/utils/search'

// Mahdia (Tunisie), photo d'Amine Mayoufi, licence Pexels :
// https://www.pexels.com/photo/clear-sky-over-town-on-shore-13131966/
const HERO_PHOTO =
  'https://images.pexels.com/photos/13131966/pexels-photo-13131966.jpeg?auto=compress&cs=tinysrgb'

const route = useRoute()
const router = useRouter()
const {
  listings,
  total,
  loading,
  loadingMore,
  slowServer,
  failed,
  loadMoreFailed,
  hasMore,
  load,
  loadMore,
} = usePublicListings()

// La recherche est dans l'adresse (/?city=Sousse&guests=4) : le lien se partage et le retour arrière fonctionne
const criteria = computed(() => readSearch(route.query))
const searching = computed(() => Object.keys(toSearchParams(criteria.value)).length > 0)

const heading = computed(() => {
  if (!searching.value) return 'Dernières annonces'
  const { city } = criteria.value
  if (loading.value || failed.value) return 'Votre recherche'
  if (total.value === 0) return city ? `Aucun logement à ${city}` : 'Aucun logement'
  if (total.value === 1) return city ? `1 logement à ${city}` : '1 logement en Tunisie'
  return city ? `${total.value} logements à ${city}` : `${total.value} logements en Tunisie`
})

const summary = computed(() => {
  const { from, to, guests } = criteria.value
  return [datesLabel(from, to), guestsLabel(guests)].join(', ')
})

// Lu par les lecteurs d'écran à chaque changement
const status = computed(() => {
  if (loading.value) return 'Chargement des annonces'
  return failed.value ? '' : heading.value
})

const reload = () => load(toSearchParams(criteria.value))

watch(
  criteria,
  () => {
    // En quittant l'accueil, l'adresse change avant que la page ne disparaisse
    if (route.path === '/') reload()
  },
  { immediate: true },
)

const title = ref<HTMLElement | null>(null)

async function search(changes: Partial<SearchCriteria>) {
  const wasSearching = searching.value
  const next = toSearchQuery({ ...criteria.value, ...changes })
  const target = router.resolve({ path: '/', query: next })
  if (target.fullPath === route.fullPath) reload()
  else await router.push(target)
  // La grande photo et sa barre disparaissent : le focus passe au titre des résultats
  if (!wasSearching && searching.value) {
    await nextTick()
    title.value?.focus({ preventScroll: true })
  }
}
</script>

<template>
  <div class="-my-4 min-h-screen bg-white">
    <div v-if="searching" class="flex justify-center px-[16px] pt-6 sm:px-[40px]">
      <HomeSearchBar :criteria="criteria" active @search="search" />
    </div>
    <section
      v-else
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
        <HomeSearchBar :criteria="criteria" :active="false" @search="search" />
      </div>
    </section>

    <section class="mx-auto box-border max-w-[1360px] px-[16px] pb-16 pt-8 sm:px-[40px]">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <component
            :is="searching ? 'h1' : 'h2'"
            ref="title"
            tabindex="-1"
            class="m-0 text-2xl font-bold leading-tight tracking-tight text-gray-900 outline-none"
          >
            {{ heading }}
          </component>
          <p v-if="searching" class="m-0 mt-1 text-gray-600">{{ summary }}</p>
        </div>
        <BudgetFilter
          v-if="searching"
          :min-price="criteria.minPrice"
          :max-price="criteria.maxPrice"
          @change="search"
        />
      </div>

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
          @click="reload"
        >
          Réessayer
        </v-btn>
      </div>

      <div v-else-if="!loading && listings.length === 0" class="flex flex-col items-start gap-4">
        <p class="m-0 text-lg text-gray-900">
          {{
            searching
              ? `Essayez d'autres dates, un budget plus large ou une autre ville.`
              : 'Aucune annonce pour le moment.'
          }}
        </p>
        <v-btn
          v-if="searching"
          to="/"
          variant="outlined"
          rounded="pill"
          class="normal-case tracking-normal"
        >
          Voir toutes les annonces
        </v-btn>
      </div>

      <ListingGrid
        v-else
        :listings="listings"
        :loading="loading"
        :from="criteria.from"
        :to="criteria.to"
      />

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
