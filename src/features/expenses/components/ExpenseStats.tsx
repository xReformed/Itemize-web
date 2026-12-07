import {
  CalendarDays,
  ChartPie,
  type LucideIcon,
  ShoppingBasket,
  Wallet,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { CATEGORY_META, CATEGORY_ORDER } from '@/constants/categories'
import { cn } from '@/lib/utils'
import type { LineItem } from '@/types/expense'
import { formatCount, formatCurrency, formatPercent } from '@/utils/format'
import {
  changeRatio,
  receiptCount,
  sumAmounts,
  totalsByCategory,
} from '../utils/expenseAnalytics'
import { ChangePill } from './ChangePill'

type ExpenseStatsProps = {
  items: LineItem[]
  previousItems: LineItem[]
  days: number
}

export function ExpenseStats({
  items,
  previousItems,
  days,
}: ExpenseStatsProps) {
  const total = sumAmounts(items)
  const previousTotal = sumAmounts(previousItems)
  const change = changeRatio(total, previousTotal)
  const previousLabel = `previous ${days} days`

  const byCategory = totalsByCategory(items)
  const topCategory = [...CATEGORY_ORDER].sort(
    (a, b) => byCategory[b] - byCategory[a],
  )[0]

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatTile
        icon={Wallet}
        label="Total spent"
        value={formatCurrency(total)}
        caption={
          change === null ? (
            'No earlier data to compare'
          ) : (
            <>
              <ChangePill ratio={change} />
              <span>vs {previousLabel}</span>
            </>
          )
        }
      />
      <StatTile
        icon={CalendarDays}
        label="Daily average"
        value={formatCurrency(Math.round(total / days))}
        caption={
          previousTotal > 0
            ? `${formatCurrency(Math.round(previousTotal / days))} a day before`
            : `Over ${days} days`
        }
      />
      <StatTile
        icon={ShoppingBasket}
        label="Items bought"
        value={String(items.length)}
        caption={`From ${formatCount(receiptCount(items), 'receipt')}`}
      />
      <StatTile
        icon={ChartPie}
        label="Biggest category"
        value={
          total > 0 ? (
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  'size-3 rounded-xs',
                  CATEGORY_META[topCategory].fillClass,
                )}
                aria-hidden
              />
              {CATEGORY_META[topCategory].label}
            </span>
          ) : (
            '—'
          )
        }
        caption={
          total > 0
            ? `${formatPercent(byCategory[topCategory] / total)} of spending`
            : 'No spending yet'
        }
      />
    </dl>
  )
}

type StatTileProps = {
  icon: LucideIcon
  label: string
  value: ReactNode
  caption: ReactNode
}

function StatTile({ icon: Icon, label, value, caption }: StatTileProps) {
  return (
    <div className="min-w-0 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <dt className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </dt>
      <dd className="mt-2 truncate text-2xl font-semibold tracking-tight">
        {value}
      </dd>
      <dd className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
        {caption}
      </dd>
    </div>
  )
}
