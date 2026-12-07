import { ArrowUpRight, Store } from 'lucide-react'
import { Link } from 'react-router'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { MerchantAvatar } from '@/components/MerchantAvatar'
import { CardContent } from '@/components/ui/card'
import { formatCount, formatCurrency } from '@/utils/format'
import type { ExpensePeriod, MerchantSummary } from '../utils/expenseAnalytics'

type TopMerchantsCardProps = {
  /** Sorted by amount spent, highest first. */
  merchants: MerchantSummary[]
  period: ExpensePeriod
  limit?: number
}

export function TopMerchantsCard({
  merchants,
  period,
  limit = 5,
}: TopMerchantsCardProps) {
  const top = merchants.slice(0, limit)
  const highest = top[0]?.total ?? 0

  return (
    <DashboardCard>
      <CardHeading
        icon={Store}
        title="Top Merchants"
        action={
          <Link
            to={`/receipts?period=${period}`}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-accent"
          >
            Receipts
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        }
      />
      <CardContent>
        {top.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No receipts in this period.
          </p>
        ) : (
          <ol className="flex flex-col gap-4">
            {top.map((merchant) => (
              <li key={merchant.name} className="flex items-center gap-3">
                <MerchantAvatar name={merchant.name} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-medium">
                      {merchant.name}
                    </span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {formatCurrency(merchant.total)}
                    </span>
                  </p>
                  <div className="mt-1.5 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-brand/15">
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{
                          width: `${(merchant.total / highest) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="w-14 shrink-0 text-right text-[11px] text-muted-foreground">
                      {formatCount(merchant.visits, 'visit')}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </DashboardCard>
  )
}
