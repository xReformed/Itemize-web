import { z } from 'zod'
import type { Cents } from '@/types/money'
import {
  amountField,
  categoryField,
  optionalText,
  pastDateField,
} from '@/utils/formSchemas'

/**
 * The form keeps the amount as typed text ("1,250.50"); validation turns it into
 * centavos. Optional text fields come back as undefined when left blank.
 */
export const manualExpenseSchema = z.object({
  amount: amountField,
  description: z
    .string()
    .trim()
    .min(1, 'Say what it was for')
    .max(60, 'Keep it under 60 characters'),
  category: categoryField,
  date: pastDateField,
  paidTo: optionalText(40),
  note: optionalText(200),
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
