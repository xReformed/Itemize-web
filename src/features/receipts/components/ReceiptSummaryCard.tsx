import { PenLine, ScanLine, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { DashboardCard } from '@/components/DashboardCard'
import { FilterSelect } from '@/components/FilterSelect'
import { MerchantAvatar } from '@/components/MerchantAvatar'
import { CardContent } from '@/components/ui/card'
import { CATEGORY_META, CATEGORY_ORDER } from '@/constants/categories'
import { revertReceipt, updateReceipt } from '@/mocks/receiptStore'
import type { Category, Receipt, ReviewIssue } from '@/types/receipt'
import { formatCount, formatCurrency, formatDate } from '@/utils/format'
import type { EditField } from '../utils/editReceipt'
import { ReceiptStatusBadge } from './ReceiptStatusBadge'

const CATEGORY_OPTIONS = CATEGORY_ORDER.map((c) => ({
  value: c,
  label: CATEGORY_META[c].label,
}))

type ReceiptSummaryCardProps = {
  receipt: Receipt
  onEdit: (field: EditField) => void
}

/** Who, how much and when, with the category one click away. */
export function ReceiptSummaryCard({
  receipt,
  onEdit,
}: ReceiptSummaryCardProps) {
  const isManual = receipt.source === 'manual'
  const flagged = (issue: ReviewIssue) => (receipt.issues ?? []).includes(issue)

  const changeCategory = (category: Category) => {
    const before = receipt
    updateReceipt(receipt.id, { category })
    toast.success(`Moved to ${CATEGORY_META[category].label}`, {
      description: 'Your spending reports now count it there.',
      action: { label: 'Undo', onClick: () => revertReceipt(before) },
    })
  }

  return (
    <DashboardCard>
      <CardContent className="flex flex-col gap-6">
        <div className="flex items-start gap-3">
          <MerchantAvatar
            name={receipt.merchant}
            className="size-11 text-base"
          />
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <span className="truncate">{receipt.merchant}</span>
              {flagged('merchant_unclear') && <CheckMark />}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isManual
                ? 'Entered by hand'
                : formatCount(receipt.itemCount, 'item')}
            </p>
          </div>
          <ReceiptStatusBadge status={receipt.status} />
        </div>

        <div>
          <p className="text-xs text-muted-foreground">Total</p>
          <p className="mt-1 flex items-center gap-2.5 text-4xl font-semibold tracking-tight tabular-nums">
            {formatCurrency(receipt.total)}
            {flagged('total_mismatch') && <CheckMark />}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 border-t border-border pt-5 text-sm sm:grid-cols-2">
          <Detail label="Date">
            <span className="flex items-center gap-2">
              {formatDate(receipt.date, 'EEE, MMM d, yyyy')}
              {flagged('date_unreadable') && <CheckMark />}
            </span>
          </Detail>
          <Detail label="Category">
            <FilterSelect
              label="Category"
              value={receipt.category}
              options={CATEGORY_OPTIONS}
              onChange={changeCategory}
              className="w-44"
            />
          </Detail>
          <Detail label="Source">
            <span className="flex items-center gap-2">
              {isManual ? (
                <PenLine className="size-4 text-muted-foreground" aria-hidden />
              ) : (
                <ScanLine
                  className="size-4 text-muted-foreground"
                  aria-hidden
                />
              )}
              {isManual ? 'No receipt, entered by hand' : 'Scanned receipt'}
            </span>
          </Detail>
          <Detail label="Note">
            {receipt.note ? (
              <span className="text-pretty">{receipt.note}</span>
            ) : (
              <button
                type="button"
                onClick={() => onEdit('note')}
                className="text-brand underline-offset-4 hover:underline"
              >
                Add a note
              </button>
            )}
          </Detail>
        </dl>
      </CardContent>
    </DashboardCard>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="flex min-h-9 items-center">{children}</dd>
    </div>
  )
}

/** Marks a value the AI flagged for review. */
function CheckMark() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-warning/10 px-1.5 py-0.5 text-[11px] font-medium tracking-normal text-warning">
      <TriangleAlert className="size-3" aria-hidden />
      Check
    </span>
  )
}
