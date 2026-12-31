import { onScopeDispose, ref } from 'vue'
import { getPublicListings, type PublicListingResponse } from '@/service/listingService'

const PAGE_SIZE = 20
const SLOW_SERVER_DELAY_MS = 3000

/** Liste paginée des annonces publiques, avec les états de chargement de la page d'accueil. */
export function usePublicListings() {
  const listings = ref<PublicListingResponse[]>([])
  const loading = ref(false)
  const loadingMore = ref(false)
  const slowServer = ref(false)
  const failed = ref(false)
  const loadMoreFailed = ref(false)
  const hasMore = ref(false)

  let currentCity = ''
  let nextPage = 0
  // Numéro de la dernière recherche : une réponse plus ancienne, arrivée en retard, est ignorée
  let requestId = 0
  let slowServerTimer: ReturnType<typeof setTimeout> | undefined

  function fetchPage(page: number) {
    return getPublicListings({ city: currentCity || undefined, page, size: PAGE_SIZE })
  }

  async function load(city: string) {
    const id = ++requestId
    currentCity = city
    loading.value = true
    loadingMore.value = false
    failed.value = false
    loadMoreFailed.value = false
    hasMore.value = false
    slowServer.value = false
    clearTimeout(slowServerTimer)
    slowServerTimer = setTimeout(() => {
      slowServer.value = true
    }, SLOW_SERVER_DELAY_MS)

    try {
      const result = await fetchPage(0)
      if (id !== requestId) return
      listings.value = result.content
      nextPage = 1
      hasMore.value = nextPage < result.totalPages
    } catch {
      if (id !== requestId) return
      listings.value = []
      failed.value = true
    }
    clearTimeout(slowServerTimer)
    slowServer.value = false
    loading.value = false
  }

  async function loadMore() {
    if (loadingMore.value) return
    const id = requestId
    loadingMore.value = true
    loadMoreFailed.value = false

    try {
      const result = await fetchPage(nextPage)
      if (id !== requestId) return
      // Une annonce publiée entre-temps décale les pages : on évite les doublons
      const known = new Set(listings.value.map((listing) => listing.id))
      listings.value.push(...result.content.filter((listing) => !known.has(listing.id)))
      nextPage += 1
      hasMore.value = nextPage < result.totalPages
    } catch {
      if (id !== requestId) return
      loadMoreFailed.value = true
    }
    loadingMore.value = false
  }

  onScopeDispose(() => {
    requestId += 1
    clearTimeout(slowServerTimer)
  })

  return {
    listings,
    loading,
    loadingMore,
    slowServer,
    failed,
    loadMoreFailed,
    hasMore,
    load,
    loadMore,
  }
}
