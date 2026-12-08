import { Camera, FileText, Plus, ReceiptText } from 'lucide-react'
import { Link } from 'react-router'
import { CardEmptyState } from '@/components/CardEmptyState'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { buttonVariants } from '@/components/ui/button'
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
        {receipts.length === 0 ? (
          <CardEmptyState
            icon={ReceiptText}
            title="No receipts yet"
            description="Scan your first receipt and it’ll show up here, itemized."
            action={
              <Link to="/scan" className={buttonVariants({ size: 'sm' })}>
                <Camera />
                Scan a receipt
              </Link>
            }
          />
        ) : (
          <ReceiptsList receipts={receipts} />
        )}
      </CardContent>
    </DashboardCard>
  )
}
