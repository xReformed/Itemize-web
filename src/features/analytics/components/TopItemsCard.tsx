import { ShoppingBasket, TrendingDown, TrendingUp } from 'lucide-react'
import { CardEmptyState } from '@/components/CardEmptyState'
import {
  CardFilterButton,
  CardHeading,
  DashboardCard,
} from '@/components/DashboardCard'
import { CardContent } from '@/components/ui/card'
import { CATEGORY_META } from '@/constants/categories'
import { cn } from '@/lib/utils'
import type { TopItem } from '@/types/analytics'
import { formatCurrency, formatPercent } from '@/utils/format'

export function TopItemsCard({ items }: { items: TopItem[] }) {
  const max = Math.max(...items.map((item) => item.total))

  return (
    <DashboardCard>
      <CardHeading
        icon={ShoppingBasket}
        title="Top Items"
        action={<CardFilterButton>This Month</CardFilterButton>}
      />
      <CardContent>
        {items.length === 0 ? (
          <CardEmptyState
            icon={ShoppingBasket}
            title="Nothing itemized this month"
            description="Items from your receipts show up here, biggest spend first."
          />
        ) : (
          <ol className="flex flex-col gap-4">
            {items.map((item) => (
              <TopItemRow
                key={item.name}
                item={item}
                share={item.total / max}
              />
            ))}
          </ol>
        )}
      </CardContent>
    </DashboardCard>
  )
}

function TopItemRow({ item, share }: { item: TopItem; share: number }) {
  const { label, fillClass } = CATEGORY_META[item.category]

  return (
    <li>
      <div className="flex items-baseline justify-between gap-3">
        <p className="truncate text-sm font-medium">{item.name}</p>
        <p className="shrink-0 text-sm font-semibold tabular-nums">
          {formatCurrency(item.total)}
        </p>
      </div>
      <div className="mt-0.5 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <p className="truncate">
          {label} · {item.receiptCount}{' '}
          {item.receiptCount === 1 ? 'receipt' : 'receipts'}
        </p>
        {item.priceChange && <PriceChange {...item.priceChange} />}
      </div>
      {/* Bar length is relative to the top item; colored by category */}
      <div
        className={cn('mt-2 h-1.5 rounded-r-full', fillClass)}
        style={{ width: `${share * 100}%` }}
        aria-hidden
      />
    </li>
  )
}

function PriceChange({ ratio, merchant }: { ratio: number; merchant: string }) {
  // A price going up is the bad direction.
  const isUp = ratio > 0
  const Icon = isUp ? TrendingUp : TrendingDown

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 font-medium',
        isUp ? 'text-danger' : 'text-success',
      )}
    >
      <Icon className="size-3" aria-hidden />
      <span className="sr-only">{isUp ? 'Price up' : 'Price down'}</span>
      {formatPercent(Math.abs(ratio))} at {merchant}
    </span>
  )
}
