import { format, subDays } from 'date-fns'
import { CalendarDays, Download } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  type DateRange,
  type ExpensePeriod,
  PERIOD_OPTIONS,
} from '../utils/expenseAnalytics'

type ExpensesToolbarProps = {
  period: ExpensePeriod
  range: DateRange
  onPeriodChange: (period: ExpensePeriod) => void
  /** Extra buttons shown after Export, e.g. Add expense. */
  actions?: ReactNode
}

/** The one filter row; the date range scopes everything below it. */
export function ExpensesToolbar({
  period,
  range,
  onPeriodChange,
  actions,
}: ExpensesToolbarProps) {
  const lastDay = subDays(range.end, 1)

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div
        role="group"
        aria-label="Date range"
        className="flex w-full rounded-xl bg-card p-1 ring-1 ring-foreground/10 sm:w-fit"
      >
        {PERIOD_OPTIONS.map((option) => {
          const isActive = option.value === period
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onPeriodChange(option.value)}
              className={cn(
                'inline-flex h-8 flex-auto items-center justify-center rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors sm:flex-none',
                isActive
                  ? 'bg-secondary text-foreground ring-1 ring-border'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <CalendarDays className="size-3.5" aria-hidden />
        {format(range.start, 'MMM d')} – {format(lastDay, 'MMM d, yyyy')}
      </p>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="outline"
          className="h-9 rounded-lg"
          aria-label="Export CSV"
        >
          <Download />
          <span className="hidden sm:inline">Export CSV</span>
        </Button>
        {actions}
      </div>
    </div>
  )
}
