/** Réglages liés au marché visé : la Tunisie. */
export const DEFAULT_CURRENCY = 'TND'

/** Centre de Tunis : position de la carte tant qu'aucune adresse n'est choisie. */
export const DEFAULT_LAT = 36.8008
export const DEFAULT_LNG = 10.18

export const COUNTRIES = [
  { code: 'TN', name: 'Tunisie' },
  { code: 'DZ', name: 'Algérie' },
  { code: 'LY', name: 'Libye' },
  { code: 'MA', name: 'Maroc' },
  { code: 'FR', name: 'France' },
  { code: 'IT', name: 'Italie' },
  { code: 'DE', name: 'Allemagne' },
  { code: 'ES', name: 'Espagne' },
  { code: 'US', name: 'États-Unis' },
]

const CURRENCY_SYMBOLS: Record<string, string> = { TND: 'DT', EUR: '€', USD: '$' }

export function getCurrencySymbol(code: string): string {
  return CURRENCY_SYMBOLS[code] || code
}
