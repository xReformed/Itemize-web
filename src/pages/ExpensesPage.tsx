import { Plus } from 'lucide-react'
import { useMemo } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import {
  AddExpenseDialog,
  bucketize,
  CategoryBreakdownCard,
  ExpenseStats,
  ExpensesToolbar,
  filterAndSortItems,
  ITEM_PAGE_SIZE,
  ItemSpendingCard,
  itemsInRange,
  PERIOD_OPTIONS,
  periodRanges,
  SpendingTrendCard,
  sumAmounts,
  summarizeItems,
  summarizeMerchants,
  TopMerchantsCard,
  totalsByCategory,
  useExpenseFilters,
} from '@/features/expenses'
import { toLineItems } from '@/mocks/data/lineItems'
import { useReceipts } from '@/mocks/receiptStore'

export function ExpensesPage() {
  const { filters, setFilters } = useExpenseFilters()
  const receipts = useReceipts()
  const lineItems = useMemo(() => toLineItems(receipts), [receipts])
  const { current, previous, days } = periodRanges(filters.period)

  const items = itemsInRange(lineItems, current)
  const previousItems = itemsInRange(lineItems, previous)
  const periodTotal = sumAmounts(items)
  const periodLabel =
    PERIOD_OPTIONS.find((o) => o.value === filters.period)?.label ?? ''
  // Daily bars up to a month; weekly beyond that so bars stay readable.
  const bucketDays = days > 31 ? 7 : 1

  const matchingItems = filterAndSortItems(summarizeItems(items), filters)
  const pageCount = Math.max(
    1,
    Math.ceil(matchingItems.length / ITEM_PAGE_SIZE),
  )
  const page = Math.min(filters.page, pageCount)
  const pageItems = matchingItems.slice(
    (page - 1) * ITEM_PAGE_SIZE,
    page * ITEM_PAGE_SIZE,
  )

  return (
    <>
      <PageHeader
        title="Expenses"
        description="Where your money goes, down to the item."
      />

      <div className="flex flex-col gap-4">
        <ExpensesToolbar
          period={filters.period}
          range={current}
          onPeriodChange={(period) => setFilters({ period })}
          actions={
            <AddExpenseDialog trigger={<Button className="h-9 rounded-lg" />}>
              <Plus />
              Add expense
            </AddExpenseDialog>
          }
        />

        <ExpenseStats items={items} previousItems={previousItems} days={days} />

        {/* Phones read chart → breakdowns → item table; on xl the breakdowns move to a side column. */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 xl:col-start-1 xl:row-start-1">
            <SpendingTrendCard
              buckets={bucketize(items, current, bucketDays)}
              bucketDays={bucketDays}
              periodLabel={periodLabel}
            />
          </div>

          <div className="grid content-start gap-4 self-start md:grid-cols-2 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:grid-cols-1">
            <CategoryBreakdownCard
              totals={totalsByCategory(items)}
              previousTotals={totalsByCategory(previousItems)}
              canCompare={previousItems.length > 0}
              days={days}
            />
            <TopMerchantsCard
              merchants={summarizeMerchants(items)}
              period={filters.period}
            />
          </div>

          <div className="min-w-0 xl:col-start-1 xl:row-start-2">
            <ItemSpendingCard
              items={pageItems}
              matchCount={matchingItems.length}
              periodTotal={periodTotal}
              filters={filters}
              page={page}
              onChange={setFilters}
            />
          </div>
        </div>
      </div>
    </>
  )
}
