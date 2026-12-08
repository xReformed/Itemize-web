import { ChartColumn, Table2 } from 'lucide-react'
import { type CSSProperties, useState } from 'react'
import {
  CardFilterButton,
  CardHeading,
  DashboardCard,
} from '@/components/DashboardCard'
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
import type { MonthlySpending } from '@/types/analytics'
import type { Cents } from '@/types/money'
import { formatCurrency, formatMonth } from '@/utils/format'
import { monthTotal, niceScaleMax } from '../utils/spending'

const PLOT_HEIGHT = 200

type SpendingHistoryCardProps = {
  data: MonthlySpending[]
  year: number
}

export function SpendingHistoryCard({ data, year }: SpendingHistoryCardProps) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const showTable = view === 'table'

  return (
    <DashboardCard>
      <CardHeading
        icon={ChartColumn}
        title="Spending History"
        action={
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Filter:
            </span>
            <CardFilterButton aria-label={`Year: ${year}`}>
              {year}
            </CardFilterButton>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label={showTable ? 'Show as chart' : 'Show as table'}
              onClick={() => setView(showTable ? 'chart' : 'table')}
            >
              {showTable ? <ChartColumn /> : <Table2 />}
            </Button>
          </div>
        }
      />
      <CardContent>
        {showTable ? (
          <SpendingTable data={data} />
        ) : (
          <SpendingChart data={data} />
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <p>*Spending by category for {year}</p>
          <ul className="flex items-center gap-4" aria-label="Legend">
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
          </ul>
        </div>
      </CardContent>
    </DashboardCard>
  )
}

function SpendingChart({ data }: { data: MonthlySpending[] }) {
  const [activeIndex, setActiveIndex] = useState(data.length - 1)

  const totals = data.map(monthTotal)
  // A new account's year is all zeros (or has no months at all).
  const isEmpty = totals.every((total) => total === 0)
  const scaleMax = niceScaleMax(Math.max(0, ...totals))
  const ticks = [scaleMax, scaleMax / 2, 0]
  const toPct = (value: Cents) => `${(value / scaleMax) * 100}%`
  const columns: CSSProperties = {
    gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
  }

  // Keep the tooltip beside the active bar, flipping sides past the midpoint
  // and clamping so it never leaves the plot on narrow screens.
  const center = ((activeIndex + 0.5) / data.length) * 100
  const tooltipPosition: CSSProperties =
    center < 50
      ? { left: `min(calc(${center}% + 18px), calc(100% - 11rem))` }
      : { right: `min(calc(${100 - center}% + 18px), calc(100% - 11rem))` }

  return (
    <div>
      <div className="flex" style={{ height: PLOT_HEIGHT }}>
        {/* Y axis */}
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

        {/* Plot */}
        <div className="relative grid flex-1" style={columns}>
          {ticks.map((t) => (
            <span
              key={t}
              className="pointer-events-none absolute inset-x-0 border-t border-border"
              style={{ bottom: toPct(t) }}
              aria-hidden
            />
          ))}

          {/* Zero-height bars would still draw slivers, so an empty year draws none. */}
          {!isEmpty &&
            data.map((month, i) => (
              <MonthColumn
                key={month.month}
                month={month}
                total={totals[i]}
                height={toPct(totals[i])}
                isActive={i === activeIndex}
                onActivate={() => setActiveIndex(i)}
              />
            ))}

          {isEmpty ? (
            <p className="pointer-events-none absolute inset-0 grid place-items-center text-xs text-muted-foreground">
              {/* The card's background behind the text hides the grid line it sits on. */}
              <span className="bg-card px-3">
                No spending recorded this year yet
              </span>
            </p>
          ) : (
            <ChartTooltip
              month={data[activeIndex]}
              total={totals[activeIndex]}
              style={tooltipPosition}
            />
          )}
        </div>
      </div>

      {/* X axis */}
      <div className="mt-2 flex" aria-hidden>
        <div className="w-12 shrink-0" />
        <div
          className="grid flex-1 text-center text-[11px] text-muted-foreground"
          style={columns}
        >
          {data.map((m, i) => (
            <span
              key={m.month}
              className={cn(i === activeIndex && 'font-medium text-foreground')}
            >
              {formatMonth(m.month)}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

type MonthColumnProps = {
  month: MonthlySpending
  total: Cents
  height: string
  isActive: boolean
  onActivate: () => void
}

function MonthColumn({
  month,
  total,
  height,
  isActive,
  onActivate,
}: MonthColumnProps) {
  const description = [
    `${formatMonth(month.month, 'MMMM yyyy')}: ${formatCurrency(total)} total`,
    ...CATEGORY_ORDER.map(
      (c) =>
        `${CATEGORY_META[c].label} ${formatCurrency(month.byCategory[c])}`,
    ),
  ].join(', ')

  return (
    <button
      type="button"
      aria-label={description}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      onClick={onActivate}
      className="group relative flex h-full items-end justify-center rounded-md px-0.75 outline-none focus-visible:bg-foreground/5"
    >
      {/* Stacked segments, bottom → top, separated by a 2px gap */}
      <span
        className={cn(
          'flex w-full max-w-6 flex-col-reverse gap-0.5 transition-[opacity,filter] duration-200',
          isActive
            ? 'opacity-100 drop-shadow-[0_0_14px_rgb(51_140_237/0.55)]'
            : 'opacity-40 group-hover:opacity-70',
        )}
        style={{ height }}
      >
        {CATEGORY_ORDER.map((c, idx) => (
          <span
            key={c}
            className={cn(
              'min-h-0.5 rounded-[4px]',
              idx === 0 && 'rounded-b-none',
              CATEGORY_META[c].fillClass,
            )}
            style={{ flex: `${month.byCategory[c]} 1 0%` }}
          />
        ))}
      </span>

      {isActive && (
        <span
          className="absolute size-2.5 rounded-full bg-white ring-2 ring-card"
          style={{ bottom: `calc(${height} + 6px)` }}
          aria-hidden
        />
      )}
    </button>
  )
}

type ChartTooltipProps = {
  month: MonthlySpending
  total: Cents
  style: CSSProperties
}

function ChartTooltip({ month, total, style }: ChartTooltipProps) {
  return (
    <div
      aria-hidden
      style={style}
      className="pointer-events-none absolute top-0 z-10 w-44 rounded-xl border border-border bg-popover/95 p-3 shadow-2xl shadow-black/40 backdrop-blur"
    >
      <p className="flex items-center gap-1.5 text-xs font-medium">
        <span className="size-1.5 rounded-full bg-foreground" />
        {formatMonth(month.month, 'MMMM yyyy')}
      </p>
      <div className="mt-2.5 space-y-1.5 text-xs">
        <TooltipRow value={formatCurrency(total)} label="Total" />
        {CATEGORY_ORDER.map((c) => (
          <TooltipRow
            key={c}
            value={formatCurrency(month.byCategory[c])}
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

function SpendingTable({ data }: { data: MonthlySpending[] }) {
  return (
    <Table className="text-xs">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="h-8 text-muted-foreground">Month</TableHead>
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
        {data.map((m) => (
          <TableRow key={m.month}>
            <TableCell className="py-1.5">
              {formatMonth(m.month, 'MMMM')}
            </TableCell>
            {CATEGORY_ORDER.map((c) => (
              <TableCell
                key={c}
                className="py-1.5 text-right text-muted-foreground tabular-nums"
              >
                {formatCurrency(m.byCategory[c])}
              </TableCell>
            ))}
            <TableCell className="py-1.5 text-right font-medium tabular-nums">
              {formatCurrency(monthTotal(m))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
