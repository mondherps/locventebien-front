import { computed, ref } from 'vue'

const TOKEN_KEY = 'token'
const token = ref(localStorage.getItem(TOKEN_KEY))

/** Vrai si un token est présent. Réactif : le menu se met à jour à la connexion et à la déconnexion. */
export const isLoggedIn = computed(() => !!token.value)

export function getToken(): string | null {
  return token.value
}

export function setToken(value: string): void {
  localStorage.setItem(TOKEN_KEY, value)
  token.value = value
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
  token.value = null
}

// Connexion ou déconnexion faite dans un autre onglet
window.addEventListener('storage', (event) => {
  if (event.key === TOKEN_KEY || event.key === null) token.value = localStorage.getItem(TOKEN_KEY)
})
