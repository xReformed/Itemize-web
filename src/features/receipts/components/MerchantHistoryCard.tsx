import { ChevronRight, Store } from 'lucide-react'
import { Link } from 'react-router'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { buttonVariants } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import type { Receipt } from '@/types/receipt'
import { formatCount, formatCurrency, formatDate } from '@/utils/format'

const SHOWN = 4

type MerchantHistoryCardProps = {
  receipt: Receipt
  /** All receipts, newest first. */
  receipts: Receipt[]
}

/** Your other receipts from the same place, and what you spend there. */
export function MerchantHistoryCard({
  receipt,
  receipts,
}: MerchantHistoryCardProps) {
  const visits = receipts.filter((r) => r.merchant === receipt.merchant)
  const others = visits.filter((r) => r.id !== receipt.id)
  const spent = visits.reduce((sum, r) => sum + r.total, 0)

  return (
    <DashboardCard>
      <CardHeading
        icon={Store}
        title={`More from ${receipt.merchant}`}
        action={
          others.length > 0 && (
            <Link
              to={`/receipts?q=${encodeURIComponent(receipt.merchant)}`}
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              See all
            </Link>
          )
        }
      />
      <CardContent>
        {others.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {receipt.source === 'manual'
              ? `This is your first ${receipt.merchant} entry.`
              : `This is your first receipt from ${receipt.merchant}.`}
          </p>
        ) : (
          <>
            <dl className="grid grid-cols-3 gap-3 rounded-xl bg-secondary/50 p-3 ring-1 ring-border">
              <Stat label="Visits" value={String(visits.length)} />
              <Stat label="Spent" value={formatCurrency(spent)} />
              <Stat
                label="Average"
                value={formatCurrency(Math.round(spent / visits.length))}
              />
            </dl>
            <ul className="mt-3">
              {others.slice(0, SHOWN).map((r) => (
                <li key={r.id}>
                  <Link
                    to={`/receipts/${r.id}`}
                    className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-accent"
                  >
                    <span className="w-14 shrink-0 text-muted-foreground">
                      {formatDate(r.date, 'MMM d')}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">
                      {r.source === 'manual'
                        ? (r.note ?? 'Entered by hand')
                        : formatCount(r.itemCount, 'item')}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatCurrency(r.total)}
                    </span>
                    <ChevronRight
                      className="size-4 text-muted-foreground"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </DashboardCard>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 truncate font-semibold tabular-nums">{value}</dd>
    </div>
  )
}
