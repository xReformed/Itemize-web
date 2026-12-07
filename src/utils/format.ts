import { format, parseISO } from 'date-fns'
import type { Cents } from '@/types/money'

/** Change these two to switch the whole app to another currency. */
const LOCALE = 'en-PH'
const CURRENCY = 'PHP'

const money = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
})
const moneyWhole = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})
const percent = new Intl.NumberFormat(LOCALE, {
  style: 'percent',
  maximumFractionDigits: 1,
})

/** "₱", for places that show the symbol without an amount. */
export const CURRENCY_SYMBOL =
  money.formatToParts(0).find((part) => part.type === 'currency')?.value ??
  CURRENCY

/** 128450 → "₱1,284.50"; with whole: true → "₱1,285" */
export function formatCurrency(cents: Cents, { whole = false } = {}) {
  return (whole ? moneyWhole : money).format(cents / 100)
}

/** 0.085 → "8.5%" */
export function formatPercent(ratio: number) {
  return percent.format(ratio)
}

/** (1, 'item') → "1 item", (14, 'item') → "14 items" */
export function formatCount(count: number, noun: string) {
  return `${count} ${count === 1 ? noun : `${noun}s`}`
}

/** 2_400_000 → "2.3 MB", 420_000 → "410 KB" */
export function formatFileSize(bytes: number) {
  const mb = bytes / (1024 * 1024)
  return mb >= 1
    ? `${mb.toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

/** "2026-12-05" → "Dec 5, 2026" */
export function formatDate(isoDate: string, pattern = 'MMM d, yyyy') {
  return format(parseISO(isoDate), pattern)
}

/** "2026-06" → "Jun" */
export function formatMonth(yearMonth: string, pattern = 'MMM') {
  return format(parseISO(`${yearMonth}-01`), pattern)
}
