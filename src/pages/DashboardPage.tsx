import { PageHeader } from '@/components/layout/PageHeader'
import {
  BudgetCard,
  MonthlySpendCard,
  SpendingHistoryCard,
  TopItemsCard,
} from '@/features/analytics'
import { RecentReceiptsCard, ReviewQueueCard } from '@/features/receipts'
import {
  budgetSummary,
  recentReceipts,
  reviewProgress,
  reviewQueue,
  spendingHistory,
  spendingYear,
  spendSummary,
  topItems,
} from '@/mocks/data/dashboard'

export function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Track your receipts and spending."
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          <MonthlySpendCard summary={spendSummary} />
          <SpendingHistoryCard data={spendingHistory} year={spendingYear} />
          <RecentReceiptsCard receipts={recentReceipts} />
        </div>

        <div className="grid grid-cols-1 content-start gap-4 md:grid-cols-2 xl:grid-cols-1">
          <BudgetCard budget={budgetSummary} />
          <ReviewQueueCard receipts={reviewQueue} progress={reviewProgress} />
          <TopItemsCard items={topItems} />
        </div>
      </div>
    </>
  )
}
