import { addDays, format } from 'date-fns'
import { ChartColumn, Table2 } from 'lucide-react'
import { type CSSProperties, useState } from 'react'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CATEGORY_META, CATEGORY_ORDER } from '@/constants/categories'
import { cn } from '@/lib/utils'
import type { Cents } from '@/types/money'
import { formatCurrency } from '@/utils/format'
import { niceScaleMax, type SpendBucket } from '../utils/expenseAnalytics'

const PLOT_HEIGHT = 200

type SpendingTrendCardProps = {
  buckets: SpendBucket[]
  /** 1 for daily bars, 7 for weekly. */
  bucketDays: number
  periodLabel: string
}

export function SpendingTrendCard({
  buckets,
  bucketDays,
  periodLabel,
}: SpendingTrendCardProps) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const showTable = view === 'table'
  const unit = bucketDays === 1 ? 'day' : 'week'
  const average = Math.round(
    buckets.reduce((sum, b) => sum + b.total, 0) / Math.max(1, buckets.length),
  )

  return (
    <DashboardCard>
      <CardHeading
        icon={ChartColumn}
        title="Spending Over Time"
        action={
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={showTable ? 'Show as chart' : 'Show as table'}
            onClick={() => setView(showTable ? 'chart' : 'table')}
          >
            {showTable ? <ChartColumn /> : <Table2 />}
          </Button>
        }
      />
      <CardContent>
        {showTable ? (
          <TrendTable buckets={buckets} bucketDays={bucketDays} />
        ) : (
          <TrendChart
            buckets={buckets}
            bucketDays={bucketDays}
            average={average}
          />
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <p>
            Spending per {unit} · {periodLabel}
          </p>
          <ul
            className="flex flex-wrap items-center gap-x-4 gap-y-1"
            aria-label="Legend"
          >
            {CATEGORY_ORDER.map((c) => (
              <li key={c} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    'size-2 rounded-xs',
                    CATEGORY_META[c].fillClass,
                  )}
                  aria-hidden
                />
                {CATEGORY_META[c].label}
              </li>
            ))}
            <li className="flex items-center gap-1.5">
              <span className="h-px w-3 bg-foreground/50" aria-hidden />
              <span>
                Average{' '}
                <span className="font-medium text-foreground tabular-nums">
                  {formatCurrency(average)}
                </span>
                /{unit}
              </span>
            </li>
          </ul>
        </div>
      </CardContent>
    </DashboardCard>
  )
}

/** "Sat, Dec 6" for a day, "Nov 30 – Dec 6" for a week. */
function bucketLabel(bucket: SpendBucket, long = false) {
  if (bucket.days === 1)
    return format(bucket.start, long ? 'EEE, MMM d' : 'MMM d')
  const last = addDays(bucket.start, bucket.days - 1)
  return `${format(bucket.start, 'MMM d')} – ${format(last, 'MMM d')}`
}

type TrendChartProps = {
  buckets: SpendBucket[]
  bucketDays: number
  average: Cents
}

function TrendChart({ buckets, bucketDays, average }: TrendChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const scaleMax = niceScaleMax(Math.max(...buckets.map((b) => b.total), 1))
  const ticks = [scaleMax, scaleMax / 2, 0]
  const toPct = (value: Cents) => `${(value / scaleMax) * 100}%`
  const columns: CSSProperties = {
    gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))`,
  }
  // Label every column when there are few; otherwise every 5th day / 2nd week, counting back from today.
  const labelEvery = buckets.length <= 8 ? 1 : bucketDays === 1 ? 5 : 2
  const showLabel = (i: number) => (buckets.length - 1 - i) % labelEvery === 0

  return (
    <div>
      <div className="flex" style={{ height: PLOT_HEIGHT }}>
        <div
          className="relative w-12 shrink-0 text-[10px] text-muted-foreground tabular-nums"
          aria-hidden
        >
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-3 translate-y-1/2"
              style={{ bottom: toPct(t) }}
            >
              {formatCurrency(t, { whole: true })}
            </span>
          ))}
        </div>

        <div
          className="relative grid flex-1"
          style={columns}
          onMouseLeave={() => setActiveIndex(null)}
        >
          {ticks.map((t) => (
            <span
              key={t}
              className="pointer-events-none absolute inset-x-0 border-t border-border"
              style={{ bottom: toPct(t) }}
              aria-hidden
            />
          ))}
          {average > 0 && (
            <span
              className="pointer-events-none absolute inset-x-0 z-[1] border-t border-foreground/50"
              style={{ bottom: toPct(average) }}
              aria-hidden
            />
          )}

          {buckets.map((bucket, i) => (
            <TrendColumn
              key={bucket.start.getTime()}
              bucket={bucket}
              height={toPct(bucket.total)}
              isActive={i === activeIndex}
              onActivate={() => setActiveIndex(i)}
              onDeactivate={() => setActiveIndex(null)}
            />
          ))}

          {activeIndex !== null && (
            <TrendTooltip
              bucket={buckets[activeIndex]}
              center={((activeIndex + 0.5) / buckets.length) * 100}
            />
          )}
        </div>
      </div>

      <div className="mt-2 flex" aria-hidden>
        <div className="w-12 shrink-0" />
        <div
          className="grid flex-1 text-center text-[11px] whitespace-nowrap text-muted-foreground"
          style={columns}
        >
          {buckets.map((bucket, i) => (
            <span
              key={bucket.start.getTime()}
              className={cn(
                'flex justify-center',
                i === activeIndex && 'font-medium text-foreground',
              )}
            >
              {showLabel(i) ? format(bucket.start, 'MMM d') : ''}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

type TrendColumnProps = {
  bucket: SpendBucket
  height: string
  isActive: boolean
  onActivate: () => void
  onDeactivate: () => void
}

function TrendColumn({
  bucket,
  height,
  isActive,
  onActivate,
  onDeactivate,
}: TrendColumnProps) {
  // A category with nothing spent draws nothing.
  const segments = CATEGORY_ORDER.filter((c) => bucket.byCategory[c] > 0)
  const description = [
    `${bucketLabel(bucket, true)}: ${formatCurrency(bucket.total)} total`,
    ...segments.map(
      (c) =>
        `${CATEGORY_META[c].label} ${formatCurrency(bucket.byCategory[c])}`,
    ),
  ].join(', ')

  return (
    <button
      type="button"
      aria-label={description}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      onBlur={onDeactivate}
      onClick={onActivate}
      className={cn(
        'relative flex h-full items-end justify-center rounded-md px-0.75 outline-none focus-visible:ring-2 focus-visible:ring-ring/60',
        isActive && 'bg-foreground/5',
      )}
    >
      <span
        className={cn(
          'flex w-full max-w-6 flex-col-reverse gap-0.5 transition-[filter] duration-150',
          isActive && 'brightness-125',
        )}
        style={{ height }}
      >
        {segments.map((c, idx) => (
          <span
            key={c}
            className={cn(
              'min-h-0.5 rounded-[4px]',
              idx === 0 && 'rounded-b-none',
              CATEGORY_META[c].fillClass,
            )}
            style={{ flex: `${bucket.byCategory[c]} 1 0%` }}
          />
        ))}
      </span>
    </button>
  )
}

function TrendTooltip({
  bucket,
  center,
}: {
  bucket: SpendBucket
  center: number
}) {
  // Sit beside the active column, flipping sides past the midpoint and never leaving the plot.
  const position: CSSProperties =
    center < 50
      ? { left: `min(calc(${center}% + 18px), calc(100% - 11rem))` }
      : { right: `min(calc(${100 - center}% + 18px), calc(100% - 11rem))` }

  return (
    <div
      aria-hidden
      style={position}
      className="pointer-events-none absolute top-0 z-10 w-44 rounded-xl border border-border bg-popover/95 p-3 shadow-2xl shadow-black/40 backdrop-blur"
    >
      <p className="text-xs font-medium">{bucketLabel(bucket, true)}</p>
      <div className="mt-2.5 space-y-1.5 text-xs">
        <TooltipRow value={formatCurrency(bucket.total)} label="Total" />
        {CATEGORY_ORDER.map((c) => (
          <TooltipRow
            key={c}
            value={formatCurrency(bucket.byCategory[c])}
            label={CATEGORY_META[c].label}
            keyClass={CATEGORY_META[c].fillClass}
          />
        ))}
      </div>
    </div>
  )
}

function TooltipRow({
  value,
  label,
  keyClass = 'bg-transparent',
}: {
  value: string
  label: string
  keyClass?: string
}) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn('h-0.5 w-3 shrink-0 rounded-full', keyClass)} />
      <span className="font-semibold tabular-nums">{value}</span>
      <span className="text-muted-foreground">{label}</span>
    </div>
  )
}

function TrendTable({
  buckets,
  bucketDays,
}: {
  buckets: SpendBucket[]
  bucketDays: number
}) {
  return (
    <div className="max-h-[260px] overflow-auto">
      <Table className="text-xs">
        <TableHeader className="sticky top-0 bg-card">
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8 text-muted-foreground">
              {bucketDays === 1 ? 'Day' : 'Week'}
            </TableHead>
            {CATEGORY_ORDER.map((c) => (
              <TableHead
                key={c}
                className="h-8 text-right text-muted-foreground"
              >
                {CATEGORY_META[c].label}
              </TableHead>
            ))}
            <TableHead className="h-8 text-right text-muted-foreground">
              Total
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...buckets].reverse().map((bucket) => (
            <TableRow key={bucket.start.getTime()}>
              <TableCell className="py-1.5">
                {bucketLabel(bucket, true)}
              </TableCell>
              {CATEGORY_ORDER.map((c) => (
                <TableCell
                  key={c}
                  className="py-1.5 text-right text-muted-foreground tabular-nums"
                >
                  {formatCurrency(bucket.byCategory[c])}
                </TableCell>
              ))}
              <TableCell className="py-1.5 text-right font-medium tabular-nums">
                {formatCurrency(bucket.total)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
