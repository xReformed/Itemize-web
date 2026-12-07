import { format, subDays } from 'date-fns'
import { z } from 'zod'
import { CATEGORY_ORDER } from '@/constants/categories'
import type { Cents } from '@/types/money'
import type { Category } from '@/types/receipt'
import { formatCurrency } from '@/utils/format'

const MAX_AMOUNT: Cents = 100_000_000 // ₱1,000,000

export const todayIso = () => format(new Date(), 'yyyy-MM-dd')
export const yesterdayIso = () => format(subDays(new Date(), 1), 'yyyy-MM-dd')

/**
 * The form keeps the amount as typed text ("1,250.50"); validation turns it into
 * centavos. Optional text fields come back as undefined when left blank.
 */
export const manualExpenseSchema = z.object({
  amount: z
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
    }),
  description: z
    .string()
    .trim()
    .min(1, 'Say what it was for')
    .max(60, 'Keep it under 60 characters'),
  category: z.custom<Category>(
    (value) => CATEGORY_ORDER.includes(value as Category),
    { message: 'Pick a category' },
  ),
  date: z
    .string()
    .min(1, 'Pick a date')
    .refine((date) => date <= todayIso(), {
      message: "Can't be in the future",
    }),
  paidTo: z
    .string()
    .trim()
    .max(40, 'Keep it under 40 characters')
    .transform((value) => value || undefined),
  note: z
    .string()
    .trim()
    .max(200, 'Keep it under 200 characters')
    .transform((value) => value || undefined),
})

export type ManualExpenseForm = z.input<typeof manualExpenseSchema>

/** Common fares with no receipt. The fare is a starting guess; your last entry replaces it. */
export const COMMUTE_PICKS: { label: string; fare: Cents }[] = [
  { label: 'Jeepney', fare: 1300 },
  { label: 'Bus', fare: 1500 },
  { label: 'MRT/LRT', fare: 2400 },
  { label: 'Tricycle', fare: 3000 },
  { label: 'Grab', fare: 18500 },
]

/** 1300 → "13", 1350 → "13.50", for putting an amount back into the text field. */
export function centsToInput(cents: Cents) {
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2)
}
