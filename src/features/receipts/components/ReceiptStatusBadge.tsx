import { CircleCheck, type LucideIcon, TriangleAlert } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { ReceiptStatus } from '@/types/receipt'

const statusConfig: Record<
  ReceiptStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  processed: {
    label: 'Processed',
    icon: CircleCheck,
    className: 'bg-success/10 text-success',
  },
  needs_review: {
    label: 'Needs review',
    icon: TriangleAlert,
    className: 'bg-warning/10 text-warning',
  },
}

export function ReceiptStatusBadge({ status }: { status: ReceiptStatus }) {
  const { label, icon: Icon, className } = statusConfig[status]

  return (
    <Badge variant="secondary" className={cn('rounded-md', className)}>
      <Icon aria-hidden />
      {label}
    </Badge>
  )
}
