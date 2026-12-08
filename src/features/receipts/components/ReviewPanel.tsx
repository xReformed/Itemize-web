import { TriangleAlert } from 'lucide-react'
import { toast } from 'sonner'
import { DashboardCard } from '@/components/DashboardCard'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { REVIEW_ISSUE_LABELS } from '@/constants/reviewIssues'
import { revertReceipt, updateReceipt } from '@/mocks/receiptStore'
import type { Cents } from '@/types/money'
import type { Receipt, ReviewIssue } from '@/types/receipt'
import { formatCount, formatCurrency, formatDate } from '@/utils/format'
import type { EditField } from '../utils/editReceipt'
import {
  ISSUE_CONFIRM,
  ISSUE_HELP,
  isUnclearItem,
  resolveIssues,
} from '../utils/review'

type ReviewPanelProps = {
  receipt: Receipt
  /** What the line items add up to, for the total_mismatch fix. */
  itemsTotal: Cents
  /** Opens the Edit dialog on a field; saving it checks off the issue. */
  onEdit: (field: EditField, issue: ReviewIssue) => void
}

/** What the AI wasn't sure about, each with a one-tap fix or "it's right". */
export function ReviewPanel({ receipt, itemsTotal, onEdit }: ReviewPanelProps) {
  const issues = receipt.issues ?? []
  if (issues.length === 0) return null

  const unclearCount = Array.from({ length: receipt.itemCount }).filter(
    (_, i) => isUnclearItem(receipt, i),
  ).length

  const details: Record<ReviewIssue, string> = {
    total_mismatch: `Items add up to ${formatCurrency(itemsTotal)}; the receipt says ${formatCurrency(receipt.total)}.`,
    date_unreadable: `Saved as ${formatDate(receipt.date, 'EEE, MMM d, yyyy')}.`,
    merchant_unclear: `Read as “${receipt.merchant}”.`,
    items_unreadable: `${formatCount(unclearCount, 'item')} marked in the list below.`,
  }

  function check(checked: ReviewIssue[], patch?: Partial<Receipt>) {
    const before = receipt
    const review = resolveIssues(receipt, checked)
    updateReceipt(receipt.id, { ...patch, ...review })

    const left = review.issues?.length ?? 0
    toast.success(left === 0 ? 'Receipt reviewed' : 'Checked', {
      description:
        left === 0
          ? 'Everything’s checked, so it’s marked as processed.'
          : `${formatCount(left, 'thing')} left to check.`,
      action: { label: 'Undo', onClick: () => revertReceipt(before) },
    })
  }

  const fixes: Partial<
    Record<ReviewIssue, { label: string; run: () => void }>
  > = {
    total_mismatch: {
      label: `Use ${formatCurrency(itemsTotal)}`,
      run: () => check(['total_mismatch'], { total: itemsTotal }),
    },
    date_unreadable: {
      label: 'Change date',
      run: () => onEdit('date', 'date_unreadable'),
    },
    merchant_unclear: {
      label: 'Change name',
      run: () => onEdit('merchant', 'merchant_unclear'),
    },
    // Fixing single items comes with item editing.
  }

  return (
    <DashboardCard className="bg-warning/5 ring-warning/25">
      <CardContent>
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-warning/15 text-warning">
            <TriangleAlert className="size-4.5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="font-medium">Needs your review</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              The AI wasn’t sure about{' '}
              {issues.length === 1 ? 'one thing' : `${issues.length} things`}.
              Compare {issues.length === 1 ? 'it' : 'them'} with the photo.
            </p>
          </div>
        </div>

        <ul className="mt-4 flex flex-col gap-2">
          {issues.map((issue) => {
            const fix = fixes[issue]
            return (
              <li
                key={issue}
                className="flex flex-col gap-3 rounded-xl bg-card/80 p-3.5 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {REVIEW_ISSUE_LABELS[issue]}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {ISSUE_HELP[issue]} {details[issue]}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {fix && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="max-sm:flex-1"
                      onClick={fix.run}
                    >
                      {fix.label}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="max-sm:flex-1"
                    onClick={() => check([issue])}
                  >
                    {ISSUE_CONFIRM[issue]}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>

        {issues.length > 1 && (
          <div className="mt-3 flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => check(issues)}>
              Everything looks right
            </Button>
          </div>
        )}
      </CardContent>
    </DashboardCard>
  )
}
