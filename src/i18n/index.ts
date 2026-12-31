import { computed, ref, watch } from 'vue'
import { createI18n } from 'vue-i18n'
import { vuetify } from '@/plugins/vuetify'
import ar from './locales/ar'
import fr from './locales/fr'

export type Locale = 'fr' | 'ar'

const STORAGE_KEY = 'locale'
const ARABIC_FORMS = ['zero', 'one', 'two', 'few', 'many', 'other']
const arabicPlural = new Intl.PluralRules('ar')

export const i18n = createI18n({
  legacy: false,
  locale: 'fr',
  fallbackLocale: 'fr',
  messages: { fr, ar },
  pluralRules: {
    // En français, le pluriel commence à 2 : « 1,5 salle de bain »
    // Avec 3 formes, la première est pour 0 : « Aucun logement »
    fr: (count, forms) => (forms === 3 ? Math.min(Math.floor(count), 2) : count >= 2 ? 1 : 0),
    ar: (count) => ARABIC_FORMS.indexOf(arabicPlural.select(count)),
  },
})

/** Pour les fichiers `.ts` ; dans un composant, utiliser `useI18n()`. */
export const { t, te } = i18n.global

function readSavedLocale(): Locale {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'ar' ? 'ar' : 'fr'
  } catch {
    return 'fr' // stockage bloqué par le navigateur
  }
}

/** Langue choisie par le visiteur, gardée d'une visite à l'autre. */
const chosenLocale = ref<Locale>(readSavedLocale())
/** Vrai sur les pages pas encore traduites (`meta.frenchOnly`) : elles restent en français. */
export const frenchOnlyPage = ref(false)

/** Langue réellement affichée. */
export const locale = computed<Locale>(() => (frenchOnlyPage.value ? 'fr' : chosenLocale.value))

export function setLocale(value: Locale) {
  chosenLocale.value = value
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Le choix vaut alors pour cette visite seulement
  }
}

watch(
  locale,
  (value) => {
    i18n.global.locale.value = value
    vuetify.locale.current.value = value
    document.documentElement.lang = value
    document.documentElement.dir = value === 'ar' ? 'rtl' : 'ltr'
  },
  { immediate: true, flush: 'sync' },
)
