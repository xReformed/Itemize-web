import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type CardEmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
  /** A button or link, e.g. "Scan a receipt". */
  action?: ReactNode
  className?: string
}

/** What a card shows when it has nothing to show yet, or couldn't load. */
export function CardEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: CardEmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-4 py-8 text-center',
        className,
      )}
    >
      <span className="grid size-10 place-items-center rounded-full bg-secondary text-muted-foreground">
        <Icon className="size-4.5" aria-hidden />
      </span>
      <p className="mt-3 text-sm font-medium">{title}</p>
      <p className="mt-1 max-w-64 text-xs text-pretty text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
