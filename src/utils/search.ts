import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import { locale, t } from '@/i18n'
import type { PublicListingsParams } from '@/service/listingService'
import { toFrenchCity } from '@/utils/places'
import { addDays, today } from '@/utils/stay'

/** Critères du formulaire. Une chaîne vide (ou null) signifie « pas de critère ». */
export interface SearchCriteria {
  city: string
  /** Dates au format AAAA-MM-JJ, toujours remplies ensemble */
  from: string
  to: string
  guests: number
  /** Prix par nuit, en dinars */
  minPrice: number | null
  maxPrice: number | null
}

/** Au dernier choix, « 6 et plus », on cherche les logements d'au moins 6 voyageurs. */
export const MAX_GUESTS = 6

/** Mêmes limites que le serveur, qui refuse la recherche au-delà. */
export const MAX_PRICE = 9_999_999
export const MAX_NIGHTS = 366
export const MAX_DAYS_AHEAD = 730

export type TripCriteria = Pick<SearchCriteria, 'city' | 'from' | 'to' | 'guests'>
export type BudgetCriteria = Pick<SearchCriteria, 'minPrice' | 'maxPrice'>

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

function readDate(value: unknown): string {
  const date = text(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && addDays(date, 0) === date ? date : ''
}

function readPrice(value: unknown): number | null {
  const price = text(value) ? Number(value) : NaN
  return Number.isFinite(price) && price >= 0 && price <= MAX_PRICE ? Math.round(price) : null
}

/** Lit la recherche dans l'adresse de la page. Une valeur fausse ou périmée est ignorée. */
export function readSearch(query: LocationQuery): SearchCriteria {
  const from = readDate(query.from)
  const to = readDate(query.to)
  const datesValid =
    from >= today() &&
    from <= addDays(today(), MAX_DAYS_AHEAD) &&
    to > from &&
    to <= addDays(from, MAX_NIGHTS)
  const guests = Number(text(query.guests))
  const minPrice = readPrice(query.minPrice)
  const maxPrice = readPrice(query.maxPrice)
  const budgetValid = minPrice === null || maxPrice === null || minPrice <= maxPrice

  return {
    city: text(query.city).slice(0, 100),
    from: datesValid ? from : '',
    to: datesValid ? to : '',
    guests: Number.isInteger(guests) ? Math.min(Math.max(guests, 1), MAX_GUESTS) : 1,
    minPrice: budgetValid ? minPrice : null,
    maxPrice: budgetValid ? maxPrice : null,
  }
}

/** Seuls les critères remplis : sert à l'adresse de la page et à l'appel de l'API. */
export function toSearchParams(criteria: SearchCriteria): PublicListingsParams {
  const params: PublicListingsParams = {}
  // « سوسة » devient « Sousse » : l'adresse et le serveur gardent le nom français
  if (criteria.city) params.city = toFrenchCity(criteria.city)
  if (criteria.from && criteria.to) {
    params.from = criteria.from
    params.to = criteria.to
  }
  if (criteria.guests > 1) params.guests = criteria.guests
  if (criteria.minPrice !== null) params.minPrice = criteria.minPrice
  if (criteria.maxPrice !== null) params.maxPrice = criteria.maxPrice
  return params
}

export function toSearchQuery(criteria: SearchCriteria): LocationQueryRaw {
  return { ...toSearchParams(criteria) }
}

export function guestsLabel(guests: number): string {
  if (guests >= MAX_GUESTS) return t('search.guestsOrMore', { n: MAX_GUESTS })
  return t('capacity.guests', { n: guests }, guests)
}

/** « 1 mars au 4 mars » ou « من 1 مارس إلى 4 مارس » (mois et chiffres en usage en Tunisie). */
export function datesLabel(from: string, to: string): string {
  if (!from || !to) return t('search.allDates')
  const day = (date: string) =>
    new Date(`${date}T12:00`).toLocaleDateString(
      locale.value === 'ar' ? 'ar-TN-u-nu-latn' : 'fr-FR',
      { day: 'numeric', month: 'short' },
    )
  return t('search.dateRange', { from: day(from), to: day(to) })
}
