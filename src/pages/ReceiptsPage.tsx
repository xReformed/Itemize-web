import { Download, Plus, ReceiptText, SearchX } from 'lucide-react'
import { Link } from 'react-router'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { Pagination } from '@/components/Pagination'
import { Button, buttonVariants } from '@/components/ui/button'
import { CardContent, CardFooter } from '@/components/ui/card'
import {
  applyFilters,
  countByStatus,
  describeScope,
  filterByStatus,
  PAGE_SIZE,
  ReceiptsList,
  ReceiptStats,
  ReceiptsToolbar,
  sortReceipts,
  useReceiptFilters,
} from '@/features/receipts'
import { cn } from '@/lib/utils'
import { useReceipts } from '@/mocks/receiptStore'

const LIST_TITLES = {
  all: 'All Receipts',
  needs_review: 'Needs Review',
  processed: 'Processed',
} as const

export function ReceiptsPage() {
  const { filters, setFilters, clearFilters } = useReceiptFilters()
  const receipts = useReceipts()

  // Status counts reflect the other filters, so the tabs show what each would return.
  const matching = applyFilters(receipts, filters)
  const counts = countByStatus(matching)
  const visible = sortReceipts(
    filterByStatus(matching, filters.status),
    filters.sort,
  )

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const page = Math.min(filters.page, pageCount)
  const pageReceipts = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <>
      <PageHeader
        title="Receipts"
        description="Every receipt you've scanned, itemized and searchable."
      />

      <div className="flex flex-col gap-4">
        <ReceiptsToolbar
          filters={filters}
          counts={counts}
          onChange={setFilters}
        />

        <ReceiptStats receipts={visible} scopeLabel={describeScope(filters)} />

        <DashboardCard>
          <CardHeading
            icon={ReceiptText}
            title={LIST_TITLES[filters.status]}
            action={
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" aria-label="Export CSV">
                  <Download />
                  <span className="hidden sm:inline">Export CSV</span>
                </Button>
                <Link to="/scan" className={buttonVariants({ size: 'sm' })}>
                  <Plus />
                  Scan Receipt
                </Link>
              </div>
            }
          />

          <CardContent className="px-2">
            {visible.length === 0 ? (
              <EmptyState onClear={clearFilters} />
            ) : (
              <ReceiptsList
                receipts={pageReceipts}
                sort={filters.sort}
                onSortChange={(sort) => setFilters({ sort })}
              />
            )}
          </CardContent>

          {visible.length > 0 && (
            <CardFooter>
              <Pagination
                page={page}
                pageSize={PAGE_SIZE}
                total={visible.length}
                onPageChange={(p) => setFilters({ page: p })}
              />
            </CardFooter>
          )}
        </DashboardCard>
      </div>
    </>
  )
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
        <SearchX className="size-5" aria-hidden />
      </span>
      <p className="mt-4 font-medium">No receipts match your filters</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Try a different search, or clear the filters to see everything.
      </p>
      <button
        type="button"
        onClick={onClear}
        className={cn(buttonVariants({ variant: 'outline' }), 'mt-5')}
      >
        Clear filters
      </button>
    </div>
  )
}
