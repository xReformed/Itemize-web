import { Search } from 'lucide-react'
import { FilterSelect } from '@/components/FilterSelect'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import {
  CATEGORY_OPTIONS,
  PERIOD_OPTIONS,
  type ReceiptFilters,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  type StatusCounts,
} from '../utils/receiptFilters'

type ReceiptsToolbarProps = {
  filters: ReceiptFilters
  counts: StatusCounts
  onChange: (patch: Partial<ReceiptFilters>) => void
}

export function ReceiptsToolbar({
  filters,
  counts,
  onChange,
}: ReceiptsToolbarProps) {
  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div
        role="group"
        aria-label="Filter by status"
        className="flex rounded-xl bg-card p-1 ring-1 ring-foreground/10 sm:w-fit"
      >
        {STATUS_OPTIONS.map((option) => {
          const isActive = filters.status === option.value
          const highlightCount =
            option.value === 'needs_review' && counts.needs_review > 0

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange({ status: option.value })}
              className={cn(
                'inline-flex h-8 flex-auto items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors sm:flex-none',
                isActive
                  ? 'bg-secondary text-foreground ring-1 ring-border'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {option.label}
              <span
                className={cn(
                  'rounded-full px-1.5 text-[11px] tabular-nums',
                  highlightCount
                    ? 'bg-warning/15 text-warning'
                    : 'bg-white/5 text-muted-foreground',
                )}
              >
                {counts[option.value]}
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div role="search" className="relative sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={filters.q}
            onChange={(e) => onChange({ q: e.target.value })}
            placeholder="Search merchants or items..."
            aria-label="Search receipts by merchant or item"
            className="h-9 bg-card pl-9 dark:bg-card"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <FilterSelect
            label="Category"
            value={filters.category}
            options={CATEGORY_OPTIONS}
            onChange={(category) => onChange({ category })}
          />
          <FilterSelect
            label="Date range"
            value={filters.period}
            options={PERIOD_OPTIONS}
            onChange={(period) => onChange({ period })}
          />
          {/* On larger screens the table headers handle sorting */}
          <FilterSelect
            label="Sort by"
            value={filters.sort}
            options={SORT_OPTIONS}
            onChange={(sort) => onChange({ sort })}
            className="col-span-2 md:hidden"
          />
        </div>
      </div>
    </div>
  )
}
