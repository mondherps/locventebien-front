import { onScopeDispose, ref } from 'vue'

const SLOW_SERVER_DELAY_MS = 3000

/** `slowServer` passe à vrai si l'attente dure : le serveur gratuit met jusqu'à 2 minutes à se réveiller. */
export function useSlowServer() {
  const slowServer = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  function stopWaiting() {
    clearTimeout(timer)
    slowServer.value = false
  }

  function startWaiting() {
    stopWaiting()
    timer = setTimeout(() => {
      slowServer.value = true
    }, SLOW_SERVER_DELAY_MS)
  }

  onScopeDispose(stopWaiting)

  return { slowServer, startWaiting, stopWaiting }
}
