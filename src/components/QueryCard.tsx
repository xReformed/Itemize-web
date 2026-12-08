import { CloudOff, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { CardEmptyState } from '@/components/CardEmptyState'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'

/** The parts of a TanStack Query result this card needs. */
type QueryLike<T> = {
  data: T | undefined
  isError: boolean
  isRefetching: boolean
  refetch: () => unknown
}

type QueryCardProps<T> = {
  query: QueryLike<T>
  /**
   * Same icon and title as the loaded card, so only the body changes when data
   * arrives. Leave out the icon for a card without a heading, e.g. when its
   * title sits beside it; the title is then only read out while loading.
   */
  icon?: LucideIcon
  title: string
  /** Set a min-height near the loaded card's, so the page doesn't jump. */
  className?: string
  children: (data: T) => ReactNode
}

/** Shows a dashboard card once its data loads: a placeholder until then, or an error with Retry. */
export function QueryCard<T>({
  query,
  icon,
  title,
  className,
  children,
}: QueryCardProps<T>) {
  // Keep showing data we already have, even if a background refresh fails.
  if (query.data !== undefined) return children(query.data)

  if (query.isError) {
    return (
      <DashboardCard className={className}>
        {icon && <CardHeading icon={icon} title={title} />}
        <CardContent className="flex flex-1 flex-col justify-center">
          <CardEmptyState
            icon={CloudOff}
            title="Couldn’t load this"
            description="Check your connection, then try again."
            className="py-4"
            action={
              <Button
                variant="outline"
                size="sm"
                disabled={query.isRefetching}
                onClick={() => query.refetch()}
              >
                {query.isRefetching ? 'Retrying…' : 'Retry'}
              </Button>
            }
          />
        </CardContent>
      </DashboardCard>
    )
  }

  return (
    <DashboardCard className={className} aria-busy="true">
      {icon && <CardHeading icon={icon} title={title} />}
      <CardContent className="flex flex-1 flex-col gap-3">
        <span className="sr-only">Loading {title}</span>
        <div className="h-7 w-2/5 animate-pulse rounded-md bg-white/6" />
        <div className="h-3 w-3/5 animate-pulse rounded-md bg-white/4" />
        <div className="min-h-12 flex-1 animate-pulse rounded-xl bg-white/4" />
      </CardContent>
    </DashboardCard>
  )
}
