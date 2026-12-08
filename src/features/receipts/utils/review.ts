import type { Receipt, ReviewIssue } from '@/types/receipt'

/** Which receipt field each flag is about, so fixing that field clears it. */
export const ISSUE_FIELD: Record<
  ReviewIssue,
  'total' | 'date' | 'merchant' | 'items'
> = {
  total_mismatch: 'total',
  date_unreadable: 'date',
  merchant_unclear: 'merchant',
  items_unreadable: 'items',
}

/** Plain-language explanation shown under each flag. */
export const ISSUE_HELP: Record<ReviewIssue, string> = {
  total_mismatch: 'A line may be missing or misread.',
  date_unreadable:
    'The date was smudged or cut off, so we used the day you scanned it.',
  merchant_unclear:
    'The store name was hard to read. Check it’s the right one.',
  items_unreadable: 'Some item names were hard to read. Check they make sense.',
}

/** What "it's fine as is" says for each flag. */
export const ISSUE_CONFIRM: Record<ReviewIssue, string> = {
  total_mismatch: 'Total is right',
  date_unreadable: 'Date is right',
  merchant_unclear: 'Name is right',
  items_unreadable: 'Items look right',
}

/**
 * The patch that clears some flags. Once none are left, the receipt counts as reviewed.
 * Merge it with any field changes and pass it to updateReceipt.
 */
export function resolveIssues(
  receipt: Receipt,
  resolved: ReviewIssue[],
): Pick<Receipt, 'issues' | 'status'> {
  const remaining = (receipt.issues ?? []).filter((i) => !resolved.includes(i))
  return remaining.length > 0
    ? { issues: remaining, status: 'needs_review' }
    : { issues: undefined, status: 'processed' }
}

/** Flags whose field changed in an edit; changing the field counts as fixing it. */
export function issuesFixedByEdit(
  receipt: Receipt,
  patch: Partial<Pick<Receipt, 'merchant' | 'date' | 'total'>>,
): ReviewIssue[] {
  return (receipt.issues ?? []).filter((issue) => {
    const field = ISSUE_FIELD[issue]
    return (
      field !== 'items' &&
      patch[field] !== undefined &&
      patch[field] !== receipt[field]
    )
  })
}

/**
 * Mock: which item lines the AI couldn't read well (every other one). The
 * backend will flag these per line; the item list and receipt image both use it.
 */
export function isUnclearItem(receipt: Receipt, index: number) {
  return (receipt.issues ?? []).includes('items_unreadable') && index % 2 === 1
}
