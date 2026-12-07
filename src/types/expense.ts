import type { Cents } from './money'
import type { Category } from './receipt'

/** One line on a receipt, as the AI extracted it. */
export interface LineItem {
  id: string
  receiptId: string
  name: string
  merchant: string
  category: Category
  /** The receipt's date, yyyy-MM-dd. */
  date: string
  amount: Cents
}

/** What the Add expense form sends, for spending with no receipt (fares, tips...). */
export interface ManualExpenseInput {
  description: string
  amount: Cents
  category: Category
  /** yyyy-MM-dd */
  date: string
  paidTo?: string
  note?: string
}
