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

/** "gradient_boosting" becomes "Gradient Boosting". */
export function formatModelName(name: string) {
  return name
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/** 229761122829154 becomes "2.30 × 10¹⁴". */
export function formatScientific(value: number) {
  const [digits, exponent] = value.toExponential(2).split('e')
  const raised = String(Number(exponent)).replace(/\d/g, (digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)])
  return `${digits} × 10${raised}`
}
