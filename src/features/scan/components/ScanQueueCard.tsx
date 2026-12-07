import { History, Inbox } from 'lucide-react'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { Button } from '@/components/ui/button'
import type { ScanJob } from '@/types/scan'
import { isActive } from '../utils/scanFiles'
import { ScanJobRow } from './ScanJobRow'

type ScanQueueCardProps = {
  jobs: ScanJob[]
  onRetry: (job: ScanJob) => void
  onRemove: (job: ScanJob) => void
  onClearFinished: () => void
}

export function ScanQueueCard({
  jobs,
  onRetry,
  onRemove,
  onClearFinished,
}: ScanQueueCardProps) {
  const activeCount = jobs.filter(isActive).length
  const finishedCount = jobs.length - activeCount

  return (
    <DashboardCard className="gap-2 pb-1">
      <CardHeading
        icon={History}
        title="Recent Scans"
        action={
          <div className="flex items-center gap-3">
            {activeCount > 0 && (
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 animate-pulse rounded-full bg-brand motion-reduce:animate-none" />
                {activeCount} in progress
              </span>
            )}
            {finishedCount > 0 && (
              <Button
                variant="ghost"
                size="xs"
                className="text-muted-foreground"
                onClick={onClearFinished}
              >
                Clear finished
              </Button>
            )}
          </div>
        }
      />

      {jobs.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <span className="grid size-11 place-items-center rounded-full bg-secondary text-muted-foreground">
            <Inbox className="size-5" aria-hidden />
          </span>
          <p className="mt-3 text-sm font-medium">No scans yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Receipts you add show up here while they're being read.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {jobs.map((job) => (
            <ScanJobRow
              key={job.id}
              job={job}
              onRetry={onRetry}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </DashboardCard>
  )
}
