import { z } from 'zod'
import type { Receipt } from '@/types/receipt'
import {
  amountField,
  categoryField,
  centsToInput,
  optionalText,
  pastDateField,
} from '@/utils/formSchemas'

export const editReceiptSchema = z.object({
  merchant: z
    .string()
    .trim()
    .min(1, 'Enter a name')
    .max(40, 'Keep it under 40 characters'),
  total: amountField,
  date: pastDateField,
  category: categoryField,
  note: optionalText(200),
})

/** What the fields hold while typing. */
export type EditReceiptForm = z.input<typeof editReceiptSchema>
/** What a valid form saves: the total in centavos, blank note as undefined. */
export type EditReceiptValues = z.output<typeof editReceiptSchema>

/** Fields the Edit dialog can open on. */
export type EditField = 'merchant' | 'total' | 'date' | 'note'

export function toEditForm(receipt: Receipt): EditReceiptForm {
  return {
    merchant: receipt.merchant,
    total: centsToInput(receipt.total),
    date: receipt.date,
    category: receipt.category,
    note: receipt.note ?? '',
  }
}
