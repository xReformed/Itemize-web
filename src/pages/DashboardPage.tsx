import {
  ChartColumn,
  FileText,
  PhilippinePeso,
  ScanSearch,
  ShoppingBasket,
  Wallet,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryCard } from '@/components/QueryCard'
import {
  BudgetCard,
  MonthlySpendCard,
  SpendingHistoryCard,
  TopItemsCard,
} from '@/features/analytics'
import { RecentReceiptsCard, ReviewQueueCard } from '@/features/receipts'
import {
  useBudgetSummary,
  useRecentReceipts,
  useReviewQueue,
  useSpendingHistory,
  useSpendSummary,
  useTopItems,
} from '@/hooks/useDashboard'

export function DashboardPage() {
  const year = new Date().getFullYear()
  const summary = useSpendSummary()
  const history = useSpendingHistory(year)
  const recentReceipts = useRecentReceipts()
  const budget = useBudgetSummary()
  const reviewQueue = useReviewQueue()
  const topItems = useTopItems()

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Track your receipts and spending."
      />

      {/* Each card loads on its own, so one slow or failed request doesn't hold up the rest. */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <QueryCard
            query={summary}
            icon={PhilippinePeso}
            title="Total Monthly Spend"
            className="min-h-58"
          >
            {(data) => <MonthlySpendCard summary={data} />}
          </QueryCard>
          <QueryCard
            query={history}
            icon={ChartColumn}
            title="Spending History"
            className="min-h-83"
          >
            {(data) => <SpendingHistoryCard data={data} year={year} />}
          </QueryCard>
          <QueryCard
            query={recentReceipts}
            icon={FileText}
            title="Recent Receipts"
            className="min-h-94"
          >
            {(data) => <RecentReceiptsCard receipts={data} />}
          </QueryCard>
        </div>

        <div className="grid grid-cols-1 content-start gap-4 md:grid-cols-2 xl:grid-cols-1">
          <QueryCard
            query={budget}
            icon={Wallet}
            title="Budget Left"
            className="min-h-52"
          >
            {(data) => <BudgetCard budget={data} />}
          </QueryCard>
          <QueryCard
            query={reviewQueue}
            icon={ScanSearch}
            title="Review Queue"
            className="min-h-54"
          >
            {(data) => (
              <ReviewQueueCard
                receipts={data.receipts}
                progress={data.progress}
              />
            )}
          </QueryCard>
          <QueryCard
            query={topItems}
            icon={ShoppingBasket}
            title="Top Items"
            className="min-h-100"
          >
            {(data) => <TopItemsCard items={data} />}
          </QueryCard>
        </div>
      </div>
    </>
  )
}
