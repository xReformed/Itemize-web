import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { deleteReceipt, restoreReceipt } from '@/mocks/receiptStore'
import type { Receipt } from '@/types/receipt'
import { formatCurrency, formatDate } from '@/utils/format'

type DeleteReceiptDialogProps = {
  receipt: Receipt
  /** Called just before the receipt goes, to leave its page. */
  onDeleted: () => void
}

/** Delete button with a confirm step; the toast offers Undo. */
export function DeleteReceiptDialog({
  receipt,
  onDeleted,
}: DeleteReceiptDialogProps) {
  const remove = () => {
    onDeleted()
    deleteReceipt(receipt.id)
    toast.success('Receipt deleted', {
      description: `${receipt.merchant} · ${formatCurrency(receipt.total)}`,
      action: { label: 'Undo', onClick: () => restoreReceipt(receipt.id) },
    })
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            variant="outline"
            size="lg"
            aria-label="Delete receipt"
            className="text-muted-foreground hover:text-danger"
          />
        }
      >
        <Trash2 />
        <span className="hidden sm:inline">Delete</span>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-danger/10 text-danger">
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete this receipt?</AlertDialogTitle>
          <AlertDialogDescription>
            {receipt.merchant}, {formatCurrency(receipt.total)} on{' '}
            {formatDate(receipt.date, 'MMM d')}. It comes off your receipts and
            spending totals.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={remove}>
            Delete receipt
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
