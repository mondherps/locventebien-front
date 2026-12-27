/**
 * URL de base de l'API backend, définie par VITE_API_URL
 * (voir .env.example). Sans elle, toutes les requêtes partiraient
 * vers le serveur Vite : on échoue tout de suite avec un message clair.
 */
const apiUrl = import.meta.env.VITE_API_URL

if (!apiUrl) {
  throw new Error(
    "VITE_API_URL n'est pas définie. Copiez .env.example en .env et renseignez l'URL du backend.",
  )
}

export const API_URL: string = apiUrl.replace(/\/+$/, '')

/** Délai maximal d'une requête API : laisse le temps au serveur de se réveiller. */
export const API_TIMEOUT_MS = 240_000
