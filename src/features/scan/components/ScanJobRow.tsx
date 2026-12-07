import {
  CircleCheck,
  CircleX,
  FileText,
  Image as ImageIcon,
  RotateCw,
  Sparkles,
  TriangleAlert,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { CATEGORY_META } from '@/constants/categories'
import { REVIEW_ISSUE_LABELS } from '@/constants/reviewIssues'
import { cn } from '@/lib/utils'
import type { ScanJob } from '@/types/scan'
import {
  formatCount,
  formatCurrency,
  formatFileSize,
  formatPercent,
} from '@/utils/format'
import { isActive, isPdf } from '../utils/scanFiles'

type ScanJobRowProps = {
  job: ScanJob
  onRetry: (job: ScanJob) => void
  onRemove: (job: ScanJob) => void
}

export function ScanJobRow({ job, onRetry, onRemove }: ScanJobRowProps) {
  const receipt = job.result

  return (
    <li className="flex items-center gap-3 px-(--card-spacing) py-3">
      <ScanThumb job={job} />

      <div className="min-w-0 flex-1">
        <p className="flex items-baseline justify-between gap-3">
          <span className="truncate text-sm font-medium">
            {receipt?.merchant ?? job.fileName}
          </span>
          {receipt && (
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {formatCurrency(receipt.total)}
            </span>
          )}
        </p>
        <StatusLine job={job} />
        {job.status === 'uploading' && <UploadBar job={job} />}
        {job.status === 'processing' && <ReadingBar />}
      </div>

      <RowActions job={job} onRetry={onRetry} onRemove={onRemove} />
    </li>
  )
}

function StatusLine({ job }: { job: ScanJob }) {
  const line =
    'mt-0.5 flex min-w-0 items-center gap-1 text-xs text-muted-foreground'
  const icon = 'size-3 shrink-0'

  switch (job.status) {
    case 'uploading':
      return (
        <p className={line}>
          <span className="truncate">
            Uploading
            {job.fileSize !== undefined &&
              ` · ${formatFileSize(job.fileSize * job.progress)} of ${formatFileSize(job.fileSize)}`}
          </span>
        </p>
      )

    case 'processing':
      return (
        <p className={line}>
          <Sparkles className={cn(icon, 'text-brand')} aria-hidden />
          <span className="truncate">Reading merchant, items and total…</span>
        </p>
      )

    case 'failed':
      return (
        <p className={line}>
          <CircleX className={cn(icon, 'text-danger')} aria-hidden />
          <span className="truncate">{job.error}</span>
        </p>
      )

    case 'done': {
      const receipt = job.result
      if (!receipt) return null
      const [firstIssue, ...otherIssues] = receipt.issues ?? []

      if (receipt.status === 'needs_review' && firstIssue) {
        return (
          <p className={line}>
            <TriangleAlert className={cn(icon, 'text-warning')} aria-hidden />
            <span className="truncate">{REVIEW_ISSUE_LABELS[firstIssue]}</span>
            {otherIssues.length > 0 && (
              <span className="shrink-0">+{otherIssues.length} more</span>
            )}
          </p>
        )
      }
      return (
        <p className={line}>
          <CircleCheck className={cn(icon, 'text-success')} aria-hidden />
          <span className="truncate">
            {formatCount(receipt.itemCount, 'item')} ·{' '}
            {CATEGORY_META[receipt.category].label}
            <span className="hidden sm:inline"> · {job.fileName}</span>
          </span>
        </p>
      )
    }
  }
}

function UploadBar({ job }: { job: ScanJob }) {
  return (
    <div
      role="progressbar"
      aria-label={`Uploading ${job.fileName}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(job.progress * 100)}
      aria-valuetext={formatPercent(job.progress)}
      className="mt-2 h-1 overflow-hidden rounded-full bg-white/8"
    >
      <div
        className="h-full rounded-full bg-brand transition-[width] duration-150"
        style={{ width: `${job.progress * 100}%` }}
      />
    </div>
  )
}

/** No percentage exists while the AI reads, so this bar just shows it's working. */
function ReadingBar() {
  return (
    <div
      role="progressbar"
      aria-label="Reading receipt"
      className="mt-2 h-1 overflow-hidden rounded-full bg-brand/15"
    >
      <div className="h-full w-1/3 animate-indeterminate rounded-full bg-linear-to-r from-transparent via-brand to-transparent motion-reduce:w-full motion-reduce:animate-none" />
    </div>
  )
}

function ScanThumb({ job }: { job: ScanJob }) {
  const [broken, setBroken] = useState(false)
  const showImage = job.previewUrl && !broken
  const FallbackIcon = isPdf(job.fileType) ? FileText : ImageIcon

  return (
    <div className="relative grid h-14 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-secondary text-muted-foreground ring-1 ring-border">
      {showImage ? (
        <img
          src={job.previewUrl}
          alt=""
          className={cn(
            'size-full object-cover',
            job.status === 'failed' && 'opacity-50 grayscale',
          )}
          onError={() => setBroken(true)}
        />
      ) : (
        <FallbackIcon className="size-5" strokeWidth={1.5} aria-hidden />
      )}

      {job.status === 'processing' && (
        <>
          <span className="absolute inset-0 bg-brand/15" />
          <span className="absolute inset-x-0 top-1/2 h-0.5 animate-scan-line bg-brand shadow-[0_0_8px_1px] shadow-brand motion-reduce:animate-none" />
        </>
      )}
    </div>
  )
}

function RowActions({ job, onRetry, onRemove }: ScanJobRowProps) {
  const name = job.result?.merchant ?? job.fileName

  if (isActive(job)) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground"
        aria-label={`Cancel scan of ${job.fileName}`}
        onClick={() => onRemove(job)}
      >
        <X />
      </Button>
    )
  }

  if (job.status === 'failed') {
    return (
      <div className="flex shrink-0 items-center gap-1">
        {!job.rejected && (
          <Button
            variant="secondary"
            size="xs"
            className="px-2.5"
            aria-label={`Retry ${job.fileName}`}
            onClick={() => onRetry(job)}
          >
            <RotateCw />
            <span className="hidden sm:inline">Retry</span>
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground"
          aria-label={`Remove ${job.fileName}`}
          onClick={() => onRemove(job)}
        >
          <X />
        </Button>
      </div>
    )
  }

  const needsReview = job.result?.status === 'needs_review'

  return (
    <Link
      to={`/receipts/${job.result?.id}`}
      aria-label={`${needsReview ? 'Review' : 'View'} ${name} receipt`}
      className={cn(
        buttonVariants({ variant: 'secondary', size: 'xs' }),
        'w-16 shrink-0',
        needsReview && 'bg-warning/15 text-warning hover:bg-warning/25',
      )}
    >
      {needsReview ? 'Review' : 'View'}
    </Link>
  )
}
