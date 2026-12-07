import type { Cents } from './money'

export type Category = 'groceries' | 'dining' | 'transport'

export type ReceiptStatus = 'processed' | 'needs_review'

/** Why the AI flagged a receipt for a human to check. */
export type ReviewIssue =
  'total_mismatch' | 'date_unreadable' | 'merchant_unclear' | 'items_unreadable'

export interface Receipt {
  id: string
  merchant: string
  category: Category
  itemCount: number
  /** ISO date, yyyy-MM-dd */
  date: string
  total: Cents
  status: ReceiptStatus
  /** Present when status is 'needs_review'. */
  issues?: ReviewIssue[]
  /** First few line-item names, for list previews and search. */
  itemPreview?: string[]
  /** 'manual' = typed in by the user, with no receipt image. Missing means scanned. */
  source?: 'scan' | 'manual'
  note?: string
}
