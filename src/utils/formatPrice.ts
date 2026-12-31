import { locale } from '@/i18n'
import { DEFAULT_CURRENCY } from '@/utils/market'

/** « 1,5 » : mêmes chiffres dans les deux langues, comme c'est l'usage en Tunisie. */
export function formatNumber(value: number): string {
  return value.toLocaleString('fr-FR')
}

/** « 85 DT », « 85,50 DT » ou « 85 د.ت » : les centimes ne s'affichent que s'il y en a. */
export function formatPrice(value: number, currency: string): string {
  const amount = Number(value || 0)
  const digits = Number.isInteger(amount) ? 0 : 2

  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency || DEFAULT_CURRENCY,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })
      .format(amount)
      .replace('TND', locale.value === 'ar' ? 'د.ت' : 'DT')
  } catch {
    // Code de devise mal formé : une seule annonce ne doit pas bloquer toute la page
    return `${amount.toLocaleString('fr-FR')} ${currency}`
  }
}
