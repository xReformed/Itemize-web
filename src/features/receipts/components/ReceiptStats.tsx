import {
  Calculator,
  type LucideIcon,
  ReceiptText,
  Sparkles,
  Wallet,
} from 'lucide-react'
import type { Receipt } from '@/types/receipt'
import { formatCurrency } from '@/utils/format'

type ReceiptStatsProps = {
  receipts: Receipt[]
  /** What the filters cover, e.g. "Last 30 days · Dining". */
  scopeLabel: string
}

export function ReceiptStats({ receipts, scopeLabel }: ReceiptStatsProps) {
  const count = receipts.length
  const total = receipts.reduce((sum, r) => sum + r.total, 0)
  const items = receipts.reduce((sum, r) => sum + r.itemCount, 0)
  const needsReview = receipts.filter((r) => r.status === 'needs_review').length

  const tiles: { label: string; value: string; caption: string; icon: LucideIcon }[] = [
    {
      label: 'Receipts',
      value: String(count),
      caption: needsReview > 0 ? `${needsReview} need review` : 'All reviewed',
      icon: ReceiptText,
    },
    {
      label: 'Total spent',
      value: formatCurrency(total),
      caption: scopeLabel,
      icon: Wallet,
    },
    {
      label: 'Avg per receipt',
      value: count > 0 ? formatCurrency(Math.round(total / count)) : '—',
      caption: `Across ${count} ${count === 1 ? 'receipt' : 'receipts'}`,
      icon: Calculator,
    },
    {
      label: 'Items itemized',
      value: String(items),
      caption: count > 0 ? `${(items / count).toFixed(1)} per receipt` : '—',
      icon: Sparkles,
    },
  ]

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map(({ label, value, caption, icon: Icon }) => (
        <div
          key={label}
          className="min-w-0 rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
        >
          <dt className="flex items-center gap-2 text-xs text-muted-foreground">
            <Icon className="size-3.5" aria-hidden />
            {label}
          </dt>
          <dd className="mt-2 truncate text-2xl font-semibold tracking-tight">
            {value}
          </dd>
          <dd className="mt-0.5 truncate text-xs text-muted-foreground">
            {caption}
          </dd>
        </div>
      ))}
    </dl>
  )
}
