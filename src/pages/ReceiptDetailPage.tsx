import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  FileQuestion,
  Pencil,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { DashboardCard } from '@/components/DashboardCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DeleteReceiptDialog,
  type EditField,
  EditReceiptDialog,
  MerchantHistoryCard,
  ReceiptImageCard,
  ReceiptItemsCard,
  ReceiptSummaryCard,
  ReviewPanel,
} from '@/features/receipts'
import { cn } from '@/lib/utils'
import { toLineItems } from '@/mocks/data/lineItems'
import { useReceipts } from '@/mocks/receiptStore'
import type { Receipt, ReviewIssue } from '@/types/receipt'

export function ReceiptDetailPage() {
  const { receiptId = '' } = useParams()
  // A fresh view per receipt, so dialogs don't carry over on Newer/Older.
  return <ReceiptDetail key={receiptId} receiptId={receiptId} />
}

type EditState = {
  open: boolean
  field?: EditField
  resolves?: ReviewIssue
}

function ReceiptDetail({ receiptId }: { receiptId: string }) {
  const navigate = useNavigate()
  const receipts = useReceipts()
  const allItems = useMemo(() => toLineItems(receipts), [receipts])
  const [edit, setEdit] = useState<EditState>({ open: false })
  const [leaving, setLeaving] = useState(false)

  const index = receipts.findIndex((r) => r.id === receiptId)
  const receipt = receipts[index] as Receipt | undefined

  // Back to wherever you came from (keeps the list's filters), else the list.
  const goBack = () => {
    const cameFromApp = (window.history.state?.idx ?? 0) > 0
    if (cameFromApp) navigate(-1)
    else navigate('/receipts')
  }

  if (!receipt) {
    // Deleting navigates away; don't flash "not found" on the way out.
    return leaving ? null : <ReceiptNotFound />
  }

  const items = allItems.filter((item) => item.receiptId === receipt.id)
  const itemsTotal = items.reduce((sum, item) => sum + item.amount, 0)
  const newer = receipts[index - 1]
  const older = receipts[index + 1]
  const openEdit = (field?: EditField, resolves?: ReviewIssue) =>
    setEdit({ open: true, field, resolves })

  return (
    <>
      <PageHeader
        title="Receipt details"
        description={
          receipt.source === 'manual'
            ? 'Spending you entered by hand, without a receipt.'
            : 'What the AI read from your receipt. Fix anything it got wrong.'
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="lg"
          className="-ml-2.5 text-muted-foreground"
          onClick={goBack}
        >
          <ArrowLeft />
          Back
        </Button>

        <div className="flex items-center gap-2">
          <nav
            aria-label="Other receipts"
            className="flex items-center gap-1 rounded-lg ring-1 ring-border"
          >
            <StepLink
              receipt={newer}
              label="Newer receipt"
              icon={ChevronLeft}
            />
            <span className="px-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
              {index + 1} of {receipts.length}
            </span>
            <StepLink
              receipt={older}
              label="Older receipt"
              icon={ChevronRight}
            />
          </nav>
          <Button
            variant="outline"
            size="lg"
            aria-label="Edit receipt"
            onClick={() => openEdit()}
          >
            <Pencil />
            <span className="hidden sm:inline">Edit</span>
          </Button>
          <DeleteReceiptDialog
            receipt={receipt}
            onDeleted={() => {
              setLeaving(true)
              goBack()
            }}
          />
        </div>
      </div>

      {/* One column on smaller screens; on xl the receipt image sits on the right and stays in view. */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px] xl:grid-rows-[auto_auto_1fr] xl:items-start">
        <div className="flex flex-col gap-4 xl:col-start-1 xl:row-start-1">
          <ReviewPanel
            receipt={receipt}
            itemsTotal={itemsTotal}
            onEdit={(field, issue) => openEdit(field, issue)}
          />
          <ReceiptSummaryCard
            receipt={receipt}
            onEdit={(field) => openEdit(field)}
          />
        </div>
        <div className="xl:sticky xl:top-6 xl:col-start-2 xl:row-span-3 xl:row-start-1">
          <ReceiptImageCard receipt={receipt} items={items} />
        </div>
        <div className="xl:col-start-1 xl:row-start-2">
          <ReceiptItemsCard
            receipt={receipt}
            items={items}
            allItems={allItems}
          />
        </div>
        <div className="xl:col-start-1 xl:row-start-3">
          <MerchantHistoryCard receipt={receipt} receipts={receipts} />
        </div>
      </div>

      <EditReceiptDialog
        receipt={receipt}
        open={edit.open}
        onOpenChange={(open) => setEdit((current) => ({ ...current, open }))}
        focusField={edit.field}
        resolves={edit.resolves}
      />
    </>
  )
}

type StepLinkProps = {
  receipt: Receipt | undefined
  label: string
  icon: typeof ChevronLeft
}

/** Newer/older arrows. They replace history, so Back still returns to the list. */
function StepLink({ receipt, label, icon: Icon }: StepLinkProps) {
  const className = cn(
    buttonVariants({ variant: 'ghost', size: 'icon-lg' }),
    'text-muted-foreground',
  )
  if (!receipt) {
    return (
      <Button
        variant="ghost"
        size="icon-lg"
        className="text-muted-foreground"
        aria-label={label}
        disabled
      >
        <Icon />
      </Button>
    )
  }
  return (
    <Link
      to={`/receipts/${receipt.id}`}
      replace
      aria-label={`${label}: ${receipt.merchant}`}
      className={className}
    >
      <Icon />
    </Link>
  )
}

function ReceiptNotFound() {
  return (
    <>
      <PageHeader title="Receipt details" />
      <DashboardCard>
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
            <FileQuestion className="size-5" aria-hidden />
          </span>
          <p className="mt-4 font-medium">Receipt not found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            It may have been deleted, or the link is wrong.
          </p>
          <Link
            to="/receipts"
            className={cn(buttonVariants({ variant: 'outline' }), 'mt-5')}
          >
            Go to receipts
          </Link>
        </div>
      </DashboardCard>
    </>
  )
}
