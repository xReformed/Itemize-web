import { ChevronDown, Ellipsis, type LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function DashboardCard({
  className,
  ...props
}: ComponentProps<typeof Card>) {
  return <Card className={cn('rounded-2xl', className)} {...props} />
}

type CardHeadingProps = {
  icon: LucideIcon
  title: string
  action?: ReactNode
}

export function CardHeading({ icon: Icon, title, action }: CardHeadingProps) {
  return (
    <div className="flex min-h-7 items-center justify-between gap-3 px-(--card-spacing)">
      <h2 className="flex items-center gap-2 text-sm font-medium">
        <Icon className="size-4" aria-hidden />
        {title}
      </h2>
      {action}
    </div>
  )
}

export function CardMenuButton({ label = 'More options' }: { label?: string }) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      className="text-muted-foreground"
    >
      <Ellipsis />
    </Button>
  )
}

/** Looks like a select; wire it to a real dropdown once filters exist. */
export function CardFilterButton({
  children,
  className,
  ...props
}: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex h-7 items-center gap-1 rounded-md bg-secondary px-2.5 text-xs font-medium ring-1 ring-border transition-colors hover:bg-accent',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
    </button>
  )
}
