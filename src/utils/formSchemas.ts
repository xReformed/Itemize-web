import { format, subDays } from 'date-fns'
import { z } from 'zod'
import { CATEGORY_ORDER } from '@/constants/categories'
import type { Cents } from '@/types/money'
import type { Category } from '@/types/receipt'
import { formatCurrency } from './format'

const MAX_AMOUNT: Cents = 100_000_000 // ₱1,000,000

export const todayIso = () => format(new Date(), 'yyyy-MM-dd')
export const yesterdayIso = () => format(subDays(new Date(), 1), 'yyyy-MM-dd')

/** Typed text like "1,250.50" in, centavos out. */
export const amountField = z
  .string()
  .trim()
  .min(1, 'Enter an amount')
  .transform((value) => value.replace(/,/g, ''))
  .refine((value) => /^\d*\.?\d{0,2}$/.test(value) && value !== '.', {
    message: 'Use a number like 13 or 13.50',
  })
  .transform((value) => Math.round(Number(value) * 100))
  .refine((cents) => cents > 0, { message: 'Amount must be more than ₱0' })
  .refine((cents) => cents <= MAX_AMOUNT, {
    message: `Amounts over ${formatCurrency(MAX_AMOUNT, { whole: true })} aren't allowed`,
  })

/** A yyyy-MM-dd date that isn't in the future. */
export const pastDateField = z
  .string()
  .min(1, 'Pick a date')
  .refine((date) => date <= todayIso(), { message: "Can't be in the future" })

export const categoryField = z.custom<Category>(
  (value) => CATEGORY_ORDER.includes(value as Category),
  { message: 'Pick a category' },
)

/** Optional text: blank comes back as undefined. */
export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .transform((value) => value || undefined)

/** 1300 → "13", 1350 → "13.50", for putting an amount back into a text field. */
export function centsToInput(cents: Cents) {
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2)
}
