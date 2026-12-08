import { CircleCheck, List, TriangleAlert } from 'lucide-react'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { LineItem } from '@/types/expense'
import type { Cents } from '@/types/money'
import type { Receipt } from '@/types/receipt'
import { formatCount, formatCurrency, formatDate } from '@/utils/format'
import { isUnclearItem } from '../utils/review'

type ReceiptItemsCardProps = {
  receipt: Receipt
  items: LineItem[]
  /** Line items from every receipt, newest first, for "last time" prices. */
  allItems: LineItem[]
}

/** Each line the AI read, with what you paid for it last time. */
export function ReceiptItemsCard({
  receipt,
  items,
  allItems,
}: ReceiptItemsCardProps) {
  const itemsTotal = items.reduce((sum, item) => sum + item.amount, 0)
  const isMismatched = (receipt.issues ?? []).includes('total_mismatch')

  return (
    <DashboardCard>
      <CardHeading
        icon={List}
        title="Items"
        action={
          <span className="text-xs text-muted-foreground">
            {formatCount(items.length, 'item')}
          </span>
        }
      />
      <CardContent>
        <ul className="divide-y divide-border">
          {items.map((item, i) => {
            const last = lastPurchase(item, allItems)
            const unclear = isUnclearItem(receipt, i)
            return (
              <li
                key={item.id}
                className="flex items-start justify-between gap-4 py-2.5 first:pt-0"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm">
                    <span className="truncate">{item.name}</span>
                    {unclear && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-warning/10 px-1.5 py-0.5 text-[10px] font-medium text-warning">
                        <TriangleAlert className="size-2.5" aria-hidden />
                        Hard to read
                      </span>
                    )}
                  </p>
                  {last && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatCurrency(last.amount)} last time ·{' '}
                      {formatDate(last.date, 'MMM d')}
                      {last.merchant !== item.merchant &&
                        ` at ${last.merchant}`}
                    </p>
                  )}
                </div>
                <p className="shrink-0 text-sm font-medium tabular-nums">
                  {formatCurrency(item.amount)}
                </p>
              </li>
            )
          })}
        </ul>

        <div className="mt-3 border-t border-border pt-3 text-sm">
          {isMismatched ? (
            <dl className="flex flex-col gap-1.5">
              <TotalRow label="Items add up to" amount={itemsTotal} />
              <TotalRow label="Receipt total" amount={receipt.total} />
              <TotalRow
                label="Not accounted for"
                amount={receipt.total - itemsTotal}
                className="mt-1 rounded-lg bg-warning/10 px-2.5 py-1.5 font-medium text-warning"
              />
            </dl>
          ) : (
            <div className="flex items-center justify-between gap-4">
              {receipt.source === 'manual' ? (
                <span className="text-muted-foreground">Total</span>
              ) : (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <CircleCheck className="size-3.5 text-success" aria-hidden />
                  Adds up to the receipt total
                </span>
              )}
              <span className="font-semibold tabular-nums">
                {formatCurrency(receipt.total)}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </DashboardCard>
  )
}

function TotalRow({
  label,
  amount,
  className,
}: {
  label: string
  amount: Cents
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 text-muted-foreground',
        className,
      )}
    >
      <dt>{label}</dt>
      <dd className="tabular-nums">{formatCurrency(amount)}</dd>
    </div>
  )
}

/** The most recent earlier purchase of the same thing, from any store. */
function lastPurchase(item: LineItem, allItems: LineItem[]) {
  return allItems.find(
    (other) =>
      other.name === item.name &&
      other.receiptId !== item.receiptId &&
      other.date < item.date,
  )
}
