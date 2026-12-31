/** « 85 € » ou « 85,50 € » : les centimes ne s'affichent que s'il y en a. */
export function formatPrice(value: number, currency: string): string {
  const amount = Number(value || 0)
  const digits = Number.isInteger(amount) ? 0 : 2

  try {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency || 'EUR',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(amount)
  } catch {
    // Code de devise mal formé : une seule annonce ne doit pas bloquer toute la page
    return `${amount.toLocaleString('fr-FR')} ${currency}`
  }
}
