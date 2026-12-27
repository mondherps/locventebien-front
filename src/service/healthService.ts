import axios from 'axios'
import { API_TIMEOUT_MS, API_URL } from '@/config'

export interface HealthResponse {
  status: string
}

let wakeUpPromise: Promise<boolean> | null = null

/**
 * Réveille le serveur, mis en veille après une période d'inactivité.
 * Un seul appel par chargement de l'application ; ne lève jamais d'erreur.
 * Sans l'instance `api` : ni jeton, ni intercepteur 401.
 */
export function wakeUpServer(): Promise<boolean> {
  wakeUpPromise ??= axios
    .get<HealthResponse>(`${API_URL}/actuator/health`, { timeout: API_TIMEOUT_MS })
    .then((response) => response.data.status === 'UP')
    .catch(() => false)

  return wakeUpPromise
}
