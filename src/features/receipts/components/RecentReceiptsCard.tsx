import { FileText, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { CardContent } from '@/components/ui/card'
import type { Receipt } from '@/types/receipt'
import { ReceiptsList } from './ReceiptsList'

export function RecentReceiptsCard({ receipts }: { receipts: Receipt[] }) {
  return (
    <DashboardCard>
      <CardHeading
        icon={FileText}
        title="Recent Receipts"
        action={
          <div className="flex items-center gap-1 text-xs font-medium">
            <Link
              to="/scan"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors hover:bg-accent"
            >
              <Plus className="size-3.5" aria-hidden />
              Scan Receipt
            </Link>
            <span className="h-4 w-px bg-border" aria-hidden />
            <Link
              to="/receipts"
              className="rounded-md px-2 py-1 transition-colors hover:bg-accent"
            >
              View All
            </Link>
          </div>
        }
      />
      <CardContent className="px-2">
        <ReceiptsList receipts={receipts} />
      </CardContent>
    </DashboardCard>
  )
}
