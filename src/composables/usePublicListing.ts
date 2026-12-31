import { onScopeDispose, ref } from 'vue'
import { isAxiosError } from 'axios'
import { useSlowServer } from '@/composables/useSlowServer'
import { getPublicListing, type PublicListingDetailResponse } from '@/service/listingService'

/** Fiche d'une annonce publique, avec ses états : chargement, introuvable, en erreur. */
export function usePublicListing() {
  const listing = ref<PublicListingDetailResponse | null>(null)
  const notFound = ref(false)
  const failed = ref(false)
  const { slowServer, startWaiting, stopWaiting } = useSlowServer()

  // Numéro du dernier chargement : une réponse plus ancienne, arrivée en retard, est ignorée
  let requestId = 0

  async function load(id: string) {
    const request = ++requestId
    listing.value = null
    notFound.value = false
    failed.value = false
    startWaiting()

    try {
      const result = await getPublicListing(id)
      if (request !== requestId) return
      listing.value = result
    } catch (error) {
      if (request !== requestId) return
      const status = isAxiosError(error) ? error.response?.status : undefined
      // 400 : identifiant trop grand pour exister
      if (status === 404 || status === 400) notFound.value = true
      else failed.value = true
    }
    stopWaiting()
  }

  onScopeDispose(() => {
    requestId += 1
  })

  return { listing, notFound, failed, slowServer, load }
}
