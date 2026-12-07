import { TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatPercent } from '@/utils/format'

type ChangePillProps = {
  /** From changeRatio(); null means there's no earlier data. */
  ratio: number | null
  className?: string
}

/** Spending change: green when it went down, red when it went up. Icon + sign, never color alone. */
export function ChangePill({ ratio, className }: ChangePillProps) {
  if (ratio === null) {
    return (
      <span className={cn('text-xs text-muted-foreground', className)}>
        New
      </span>
    )
  }

  const isDown = ratio <= 0
  const Icon = isDown ? TrendingDown : TrendingUp

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums',
        isDown ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger',
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      <span className="sr-only">{isDown ? 'Down' : 'Up'}</span>
      {formatPercent(Math.abs(ratio))}
    </span>
  )
}
