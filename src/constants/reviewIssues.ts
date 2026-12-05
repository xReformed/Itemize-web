import type { ReviewIssue } from '@/types/receipt'

export const REVIEW_ISSUE_LABELS: Record<ReviewIssue, string> = {
  total_mismatch: "Total doesn't match items",
  date_unreadable: 'Date unreadable',
  merchant_unclear: 'Merchant name unclear',
  items_unreadable: 'Some items unreadable',
}
