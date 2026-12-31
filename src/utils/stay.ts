import type { PublicListingDetailResponse } from '@/service/listingService'

const DAY_MS = 86_400_000

export interface Stay {
  nights: number
  /** Prix des nuits, sans les frais de ménage */
  nightsPrice: number
  total: number
  /** Vrai si toutes les nuits sont au prix habituel */
  regularPrice: boolean
}

export type StayResult = { stay: Stay; error?: never } | { stay?: never; error: string }

/** Date du jour chez le visiteur, au format AAAA-MM-JJ. */
export function today(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Chaîne vide si la date est invalide (année à plus de 4 chiffres saisie au clavier, par exemple). */
export function addDays(date: string, days: number): string {
  const time = new Date(Date.parse(date) + days * DAY_MS)
  return Number.isNaN(time.getTime()) ? '' : time.toISOString().slice(0, 10)
}

export function countNights(arrival: string, departure: string): number {
  return Math.round((Date.parse(departure) - Date.parse(arrival)) / DAY_MS)
}

// Calcul en centimes : 0,1 + 0,2 ne fait pas exactement 0,3
const toCents = (amount: number) => Math.round(amount * 100)

const nightsLabel = (count: number) => (count > 1 ? `${count} nuits` : '1 nuit')

/** Prix d'un séjour, ou la raison pour laquelle il n'est pas possible. Dates au format AAAA-MM-JJ. */
export function computeStay(
  listing: Pick<
    PublicListingDetailResponse,
    | 'pricePerNight'
    | 'cleaningFee'
    | 'minNights'
    | 'maxNights'
    | 'unavailableDates'
    | 'specialPrices'
  >,
  arrival: string,
  departure: string,
): StayResult {
  if (arrival < today()) return { error: "La date d'arrivée est déjà passée." }

  const nights = countNights(arrival, departure)
  if (Number.isNaN(nights)) return { error: 'Ces dates ne sont pas valides.' }
  if (nights < 1) return { error: "Le départ doit être après l'arrivée." }
  if (listing.minNights && nights < listing.minNights) {
    return { error: `Le séjour minimum est de ${nightsLabel(listing.minNights)}.` }
  }
  if (listing.maxNights && nights > listing.maxNights) {
    return { error: `Le séjour maximum est de ${nightsLabel(listing.maxNights)}.` }
  }

  // Au-delà d'un an, inutile de parcourir chaque nuit d'une date mal saisie
  if (nights > 366) return { error: 'Le séjour ne peut pas dépasser un an.' }

  const unavailable = new Set(listing.unavailableDates)
  const specialPrices = new Map(listing.specialPrices.map(({ date, price }) => [date, price]))
  let nightsCents = 0
  let regularPrice = true

  for (let i = 0; i < nights; i++) {
    const night = addDays(arrival, i)
    if (unavailable.has(night)) {
      return { error: "Le logement n'est pas disponible à ces dates." }
    }
    const price = specialPrices.get(night) ?? listing.pricePerNight
    if (price !== listing.pricePerNight) regularPrice = false
    nightsCents += toCents(price)
  }

  return {
    stay: {
      nights,
      nightsPrice: nightsCents / 100,
      total: (nightsCents + toCents(listing.cleaningFee ?? 0)) / 100,
      regularPrice,
    },
  }
}
