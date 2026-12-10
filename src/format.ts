const decimal = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const angle = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 })

// Remove floating-point noise before applying the two-decimal display rounding.
export const formatDecimal = (value: number) => decimal.format(Number(value.toFixed(10)))
export const formatAngle = (value: number) => `${angle.format(value)}°`
