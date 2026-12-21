const rupees = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 })

export function formatRupees(amount: number) {
  return `PKR ${rupees.format(amount)}`
}

/** Short form in the units used in Pakistani property listings. */
export function formatLakhCrore(amount: number) {
  if (amount >= 10_000_000) return `${(amount / 10_000_000).toFixed(2)} crore`
  if (amount >= 100_000) return `${(amount / 100_000).toFixed(2)} lakh`
  return rupees.format(amount)
}

/** "gradient_boosting" becomes "Gradient boosting". */
export function formatModelName(name: string) {
  const words = name.replaceAll('_', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
