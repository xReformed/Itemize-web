import { CircleCheck, ScanSearch, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { buttonVariants } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { REVIEW_ISSUE_LABELS } from '@/constants/reviewIssues'
import { cn } from '@/lib/utils'
import type { ReviewProgress } from '@/types/analytics'
import type { Receipt } from '@/types/receipt'
import { formatCurrency, formatPercent } from '@/utils/format'
import { MerchantAvatar } from '@/components/MerchantAvatar'

type ReviewQueueCardProps = {
  receipts: Receipt[]
  progress: ReviewProgress
  /** Max rows to show; the rest are behind "View all". */
  limit?: number
}

export function ReviewQueueCard({
  receipts,
  progress,
  limit = 4,
}: ReviewQueueCardProps) {
  return (
    <DashboardCard>
      <CardHeading
        icon={ScanSearch}
        title="Review Queue"
        action={
          <Link
            to="/receipts?status=needs_review"
            className="rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-accent"
          >
            View all
          </Link>
        }
      />
      <CardContent className="flex flex-col gap-5">
        <ReviewMeter progress={progress} />

        {receipts.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-border bg-white/2 p-3">
            <CircleCheck className="size-5 shrink-0 text-success" aria-hidden />
            <div>
              <p className="text-sm font-medium">All caught up</p>
              <p className="text-xs text-muted-foreground">
                {progress.total === 0
                  ? 'Scans the AI isn’t sure about will show up here.'
                  : 'Every scan has been checked.'}
              </p>
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {receipts.slice(0, limit).map((receipt) => (
              <QueueRow key={receipt.id} receipt={receipt} />
            ))}
          </ul>
        )}
      </CardContent>
    </DashboardCard>
  )
}

function ReviewMeter({ progress }: { progress: ReviewProgress }) {
  const ratio = progress.total === 0 ? 0 : progress.reviewed / progress.total

  return (
    <div>
      <div
        role="progressbar"
        aria-label="Receipts reviewed"
        aria-valuemin={0}
        aria-valuemax={progress.total}
        aria-valuenow={progress.reviewed}
        className="h-2 overflow-hidden rounded-full bg-brand/15"
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-brand to-[#a9bdff]"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      {progress.total === 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">
          No scans this month yet
        </p>
      ) : (
        <div className="mt-2 flex items-center justify-between gap-3 text-xs">
          <p className="text-muted-foreground">
            Reviewed{' '}
            <span className="font-semibold text-foreground">
              {formatPercent(ratio)}
            </span>{' '}
            of scans
          </p>
          <p>
            <span className="font-semibold">{progress.reviewed}</span>
            <span className="text-muted-foreground">
              {' '}
              of {progress.total} done
            </span>
          </p>
        </div>
      )}
    </div>
  )
}

function QueueRow({ receipt }: { receipt: Receipt }) {
  const [firstIssue, ...otherIssues] = receipt.issues ?? []

  return (
    <li className="flex items-center gap-3">
      <MerchantAvatar name={receipt.merchant} />
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-medium">
            {receipt.merchant}
          </span>
          <span className="shrink-0 text-sm font-semibold tabular-nums">
            {formatCurrency(receipt.total)}
          </span>
        </p>
        {firstIssue && (
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <TriangleAlert
              className="size-3 shrink-0 text-warning"
              aria-hidden
            />
            <span className="truncate">{REVIEW_ISSUE_LABELS[firstIssue]}</span>
            {otherIssues.length > 0 && (
              <span className="shrink-0">+{otherIssues.length} more</span>
            )}
          </p>
        )}
      </div>
      <Link
        to={`/receipts/${receipt.id}`}
        aria-label={`Review ${receipt.merchant} receipt`}
        className={cn(
          buttonVariants({ variant: 'secondary', size: 'xs' }),
          'px-3',
        )}
      >
        Review
      </Link>
    </li>
  )
}
