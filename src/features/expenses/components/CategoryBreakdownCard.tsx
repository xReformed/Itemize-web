import { ChartPie } from 'lucide-react'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { CardContent } from '@/components/ui/card'
import { CATEGORY_META, CATEGORY_ORDER } from '@/constants/categories'
import { cn } from '@/lib/utils'
import { formatCurrency, formatPercent } from '@/utils/format'
import { type CategoryTotals, changeRatio } from '../utils/expenseAnalytics'
import { ChangePill } from './ChangePill'

type CategoryBreakdownCardProps = {
  totals: CategoryTotals
  previousTotals: CategoryTotals
  /** False when the previous period has no data at all, so changes aren't shown. */
  canCompare: boolean
  days: number
}

export function CategoryBreakdownCard({
  totals,
  previousTotals,
  canCompare,
  days,
}: CategoryBreakdownCardProps) {
  const total = CATEGORY_ORDER.reduce((sum, c) => sum + totals[c], 0)
  const share = (c: (typeof CATEGORY_ORDER)[number]) =>
    total === 0 ? 0 : totals[c] / total

  return (
    <DashboardCard>
      <CardHeading icon={ChartPie} title="By Category" />
      <CardContent className="flex flex-col gap-5">
        {/* Thin segmented bar: the rows below carry names and figures */}
        <div
          role="img"
          aria-label={CATEGORY_ORDER.map(
            (c) => `${CATEGORY_META[c].label} ${formatPercent(share(c))}`,
          ).join(', ')}
          className="flex h-2 gap-0.5"
        >
          {total === 0 ? (
            <span className="flex-1 rounded-full bg-white/8" />
          ) : (
            CATEGORY_ORDER.filter((c) => totals[c] > 0).map((c) => (
              <span
                key={c}
                className={cn('rounded-full', CATEGORY_META[c].fillClass)}
                style={{ flex: `${totals[c]} 1 0%` }}
              />
            ))
          )}
        </div>

        <ul className="flex flex-col gap-4">
          {CATEGORY_ORDER.map((c) => (
            <li key={c} className="flex gap-3">
              <span
                className={cn(
                  'mt-1.5 size-2.5 shrink-0 rounded-xs',
                  CATEGORY_META[c].fillClass,
                )}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium">
                    {CATEGORY_META[c].label}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatCurrency(totals[c])}
                  </span>
                </p>
                <p className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>{formatPercent(share(c))} of spending</span>
                  {canCompare && (
                    <ChangePill
                      ratio={changeRatio(totals[c], previousTotals[c])}
                    />
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>

        {canCompare && (
          <p className="text-xs text-muted-foreground">
            Changes compare with the previous {days} days.
          </p>
        )}
      </CardContent>
    </DashboardCard>
  )
}
