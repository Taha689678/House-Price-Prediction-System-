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

const longDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "2026-11-27" becomes "27 November 2026". */
export function formatDate(isoDate: string) {
  return longDate.format(new Date(`${isoDate.slice(0, 10)}T00:00:00Z`))
}

export const formatCount = (value: number) => rupees.format(value)

/** Turns the ISO dates inside a message into readable ones. */
export const withReadableDates = (message: string) => message.replace(/\d{4}-\d{2}-\d{2}/g, formatDate)
