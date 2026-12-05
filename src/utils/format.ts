import { format, parseISO } from 'date-fns'
import type { Cents } from '@/types/money'

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})
const usdWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})
const percent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 1,
})

export function formatCurrency(cents: Cents, { whole = false } = {}) {
  return (whole ? usdWhole : usd).format(cents / 100)
}

/** 0.085 → "8.5%" */
export function formatPercent(ratio: number) {
  return percent.format(ratio)
}

/** "2026-12-05" → "Dec 5, 2026" */
export function formatDate(isoDate: string, pattern = 'MMM d, yyyy') {
  return format(parseISO(isoDate), pattern)
}

/** "2026-06" → "Jun" */
export function formatMonth(yearMonth: string, pattern = 'MMM') {
  return format(parseISO(`${yearMonth}-01`), pattern)
}
