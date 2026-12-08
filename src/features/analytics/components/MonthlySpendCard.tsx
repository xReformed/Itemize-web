import {
  ArrowRight,
  Info,
  PhilippinePeso,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { Link } from 'react-router'
import {
  CardHeading,
  CardMenuButton,
  DashboardCard,
} from '@/components/DashboardCard'
import { CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { SpendSummary } from '@/types/analytics'
import { formatCurrency, formatPercent } from '@/utils/format'

type Tone = 'brand' | 'danger' | 'success'

const toneClasses: Record<Tone, string> = {
  brand: 'bg-brand/15 text-brand',
  danger: 'bg-danger/15 text-danger',
  success: 'bg-success/15 text-success',
}

export function MonthlySpendCard({ summary }: { summary: SpendSummary }) {
  // No spending last month means there's nothing to compare with (and no dividing by zero).
  const change =
    summary.previousMonthTotal > 0
      ? (summary.monthTotal - summary.previousMonthTotal) /
        summary.previousMonthTotal
      : null

  return (
    <DashboardCard>
      <CardHeading
        icon={PhilippinePeso}
        title="Total Monthly Spend"
        action={<CardMenuButton />}
      />
      <CardContent className="@container flex flex-col gap-5">
        {/* Tiles sit beside the hero figure when the card is wide, below it when narrow */}
        <div className="flex flex-col gap-4 @2xl:flex-row @2xl:items-end @2xl:justify-between">
          <div className="shrink-0">
            <p className="text-5xl font-semibold tracking-tight">
              {formatCurrency(summary.monthTotal)}
            </p>
            {change === null ? (
              <p className="mt-2 text-xs text-muted-foreground">
                No spending last month to compare with
              </p>
            ) : (
              <MonthChange change={change} />
            )}
          </div>

          <dl className="grid grid-cols-3 gap-2 @2xl:max-w-[30rem] @2xl:flex-1">
            <StatTile
              label="Receipts"
              value={String(summary.receiptCount)}
              tag="This month"
              tone="brand"
            />
            <StatTile
              label="Highest"
              value={summary.highest && formatCurrency(summary.highest.total)}
              tag={summary.highest?.merchant}
              tone="danger"
            />
            <StatTile
              label="Lowest"
              value={summary.lowest && formatCurrency(summary.lowest.total)}
              tag={summary.lowest?.merchant}
              tone="success"
            />
          </dl>
        </div>

        <ReviewBanner count={summary.needsReviewCount} />
      </CardContent>
    </DashboardCard>
  )
}

function MonthChange({ change }: { change: number }) {
  // Spending going down is the good direction.
  const isDown = change < 0

  return (
    <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-medium',
          isDown ? toneClasses.success : toneClasses.danger,
        )}
      >
        {isDown ? (
          <TrendingDown className="size-3" aria-hidden />
        ) : (
          <TrendingUp className="size-3" aria-hidden />
        )}
        {formatPercent(Math.abs(change))}
      </span>
      {isDown ? 'less' : 'more'} than last month
    </p>
  )
}

type StatTileProps = {
  label: string
  /** Absent when there's nothing to show yet, e.g. no receipts this month. */
  value?: string
  tag?: string
  tone: Tone
}

function StatTile({ label, value, tag, tone }: StatTileProps) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-white/2 px-2.5 py-2.5 sm:px-3">
      <dt className="flex items-center gap-1 text-xs text-muted-foreground">
        {label}
        <Info className="size-3" aria-hidden />
      </dt>
      {/* The tag wraps under the value when the tile is narrow */}
      <dd className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
        {value ? (
          <span className="text-base font-semibold sm:text-lg">{value}</span>
        ) : (
          <span className="text-base font-semibold text-muted-foreground sm:text-lg">
            <span aria-hidden>—</span>
            <span className="sr-only">None yet</span>
          </span>
        )}
        {tag && (
          <span
            className={cn(
              'max-w-full truncate rounded-md px-1.5 py-0.5 text-[10px] font-medium',
              toneClasses[tone],
            )}
          >
            {tag}
          </span>
        )}
      </dd>
    </div>
  )
}

function ReviewBanner({ count }: { count: number }) {
  if (count === 0) return null

  return (
    <div className="flex flex-col gap-3 rounded-2xl glow-banner p-3 text-sm text-white sm:flex-row sm:items-center sm:justify-between sm:rounded-full sm:py-2 sm:pr-2 sm:pl-2.5">
      <p className="flex items-center gap-2.5">
        <span
          className="grid size-5 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-[#3a44d6]"
          aria-hidden
        >
          !
        </span>
        <span>
          <strong className="font-semibold">
            {count} {count === 1 ? 'receipt needs' : 'receipts need'} review.
          </strong>{' '}
          <span className="text-white/80">
            The AI wasn&apos;t sure about some fields.
          </span>
        </span>
      </p>
      <Link
        to="/receipts?status=needs_review"
        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-black/30 px-3.5 py-1.5 text-xs font-semibold ring-1 ring-white/10 transition-colors hover:bg-black/45 sm:self-auto"
      >
        Review now
        <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  )
}
