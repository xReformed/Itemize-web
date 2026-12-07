import {
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  Search,
  SearchX,
  ShoppingBasket,
} from 'lucide-react'
import { CategoryLabel } from '@/components/CategoryLabel'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { FilterSelect } from '@/components/FilterSelect'
import { Pagination } from '@/components/Pagination'
import { Button } from '@/components/ui/button'
import { CardContent, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { Cents } from '@/types/money'
import { formatCount, formatCurrency, formatPercent } from '@/utils/format'
import type { ExpenseFilters } from '../hooks/useExpenseFilters'
import type { ItemSummary } from '../utils/expenseAnalytics'
import {
  ITEM_CATEGORY_OPTIONS,
  ITEM_PAGE_SIZE,
  ITEM_SORT_OPTIONS,
  type ItemSort,
  type ItemSortField,
} from '../utils/itemTable'

type ItemSpendingCardProps = {
  /** The current page of items, already filtered and sorted. */
  items: ItemSummary[]
  /** How many items match the search and category, across all pages. */
  matchCount: number
  /** Everything spent in the period, for each item's share. */
  periodTotal: Cents
  filters: ExpenseFilters
  page: number
  onChange: (patch: Partial<ExpenseFilters>) => void
}

export function ItemSpendingCard({
  items,
  matchCount,
  periodTotal,
  filters,
  page,
  onChange,
}: ItemSpendingCardProps) {
  const share = (item: ItemSummary) =>
    periodTotal === 0 ? 0 : item.total / periodTotal

  return (
    <DashboardCard>
      <CardHeading
        icon={ShoppingBasket}
        title="Spending by Item"
        action={
          <span className="text-xs text-muted-foreground">
            {formatCount(matchCount, 'item')}
          </span>
        }
      />

      <CardContent className="flex flex-col gap-3 px-2">
        <div className="flex flex-col gap-2 px-2 sm:flex-row sm:items-center">
          <div role="search" className="relative sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={filters.q}
              onChange={(e) => onChange({ q: e.target.value })}
              placeholder="Search items or merchants..."
              aria-label="Search items or merchants"
              className="h-9 pl-9"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <FilterSelect
              label="Category"
              value={filters.category}
              options={ITEM_CATEGORY_OPTIONS}
              onChange={(category) => onChange({ category })}
            />
            {/* On larger screens the table headers handle sorting */}
            <FilterSelect
              label="Sort by"
              value={filters.sort}
              options={ITEM_SORT_OPTIONS}
              onChange={(sort) => onChange({ sort })}
              className="md:hidden"
            />
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-secondary text-muted-foreground">
              <SearchX className="size-5" aria-hidden />
            </span>
            <p className="mt-3 text-sm font-medium">No items match</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try another search or category.
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => onChange({ q: '', category: 'all' })}
            >
              Clear search
            </Button>
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <ItemTable
                items={items}
                share={share}
                sort={filters.sort}
                onSortChange={(sort) => onChange({ sort })}
              />
            </div>
            <ItemCards items={items} share={share} className="md:hidden" />
          </>
        )}
      </CardContent>

      {matchCount > 0 && (
        <CardFooter>
          <Pagination
            page={page}
            pageSize={ITEM_PAGE_SIZE}
            total={matchCount}
            onPageChange={(p) => onChange({ page: p })}
          />
        </CardFooter>
      )}
    </DashboardCard>
  )
}

const headClass =
  'h-9 text-[11px] font-medium tracking-wide text-muted-foreground uppercase'

type ListProps = {
  items: ItemSummary[]
  share: (item: ItemSummary) => number
}

function ItemTable({
  items,
  share,
  sort,
  onSortChange,
}: ListProps & { sort: ItemSort; onSortChange: (sort: ItemSort) => void }) {
  const sortProps = { sort, onSortChange }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={headClass}>Item</TableHead>
          <TableHead className={headClass}>Category</TableHead>
          <SortableHead label="Bought" field="count" {...sortProps} />
          <SortableHead label="Avg price" field="avg" {...sortProps} />
          <SortableHead label="Total" field="total" {...sortProps} />
          <TableHead className={cn(headClass, 'w-40')}>Share</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.name}>
            <TableCell>
              <p className="font-medium">{item.name}</p>
              <p className="max-w-64 truncate text-xs text-muted-foreground">
                {merchantLine(item.merchants)}
              </p>
            </TableCell>
            <TableCell>
              <CategoryLabel category={item.category} />
            </TableCell>
            <TableCell className="text-right text-muted-foreground tabular-nums">
              {item.count}×
            </TableCell>
            <TableCell className="text-right text-muted-foreground tabular-nums">
              {formatCurrency(item.avgPrice)}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatCurrency(item.total)}
            </TableCell>
            <TableCell>
              <ShareMeter ratio={share(item)} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

type SortableHeadProps = {
  label: string
  field: ItemSortField
  sort: ItemSort
  onSortChange: (sort: ItemSort) => void
}

function SortableHead({ label, field, sort, onSortChange }: SortableHeadProps) {
  const isActive = sort.startsWith(field)
  const isAscending = isActive && sort.endsWith('_asc')
  // First click sorts highest first; the next click flips it.
  const next: ItemSort =
    isActive && !isAscending ? `${field}_asc` : `${field}_desc`
  const Icon = !isActive ? ChevronsUpDown : isAscending ? ArrowUp : ArrowDown

  return (
    <TableHead
      aria-sort={!isActive ? 'none' : isAscending ? 'ascending' : 'descending'}
      className={cn(headClass, 'text-right')}
    >
      <button
        type="button"
        onClick={() => onSortChange(next)}
        className={cn(
          'inline-flex items-center gap-1 tracking-wide uppercase transition-colors hover:text-foreground',
          isActive && 'text-foreground',
        )}
      >
        {label}
        <Icon className="size-3" aria-hidden />
      </button>
    </TableHead>
  )
}

/** One-hue meter: the item's share of everything spent in the period. */
function ShareMeter({ ratio }: { ratio: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-brand/15">
        <div
          className="h-full rounded-full bg-brand"
          style={{ width: `${Math.max(ratio * 100, 2)}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatPercent(ratio)}
      </span>
    </div>
  )
}

function ItemCards({
  items,
  share,
  className,
}: ListProps & { className?: string }) {
  return (
    <ul className={cn('divide-y divide-border', className)}>
      {items.map((item) => (
        <li key={item.name} className="flex items-start gap-3 px-2 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{item.name}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
              <CategoryLabel category={item.category} />
              <span aria-hidden>·</span>
              <span>
                {item.count}× at {formatCurrency(item.avgPrice)}
              </span>
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-sm font-semibold tabular-nums">
              {formatCurrency(item.total)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              {formatPercent(share(item))}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** "FreshMart", "FreshMart, City Market" or "FreshMart +2 more" */
function merchantLine(merchants: string[]) {
  if (merchants.length <= 2) return merchants.join(', ')
  return `${merchants[0]} +${merchants.length - 1} more`
}
