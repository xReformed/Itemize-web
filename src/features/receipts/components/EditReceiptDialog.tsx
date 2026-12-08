import { zodResolver } from '@hookform/resolvers/zod'
import { type RefObject, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { AmountInput } from '@/components/form/AmountInput'
import { CategoryPicker } from '@/components/form/CategoryPicker'
import { FormDialogContent } from '@/components/form/FormDialogContent'
import { FormField } from '@/components/form/FormField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { revertReceipt, updateReceipt } from '@/mocks/receiptStore'
import type { Receipt, ReviewIssue } from '@/types/receipt'
import { formatCurrency } from '@/utils/format'
import { todayIso } from '@/utils/formSchemas'
import {
  type EditField,
  type EditReceiptForm,
  type EditReceiptValues,
  editReceiptSchema,
  toEditForm,
} from '../utils/editReceipt'
import { ISSUE_HELP, issuesFixedByEdit, resolveIssues } from '../utils/review'

type EditReceiptDialogProps = {
  receipt: Receipt
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The field to put the cursor in, e.g. the date when fixing an unreadable date. */
  focusField?: EditField
  /** The review flag this was opened from; saving counts as checking it. */
  resolves?: ReviewIssue
}

/** Fix what the AI read: name, total, date, category and a note. */
export function EditReceiptDialog({
  receipt,
  open,
  onOpenChange,
  focusField = 'merchant',
  resolves,
}: EditReceiptDialogProps) {
  const formRef = useRef<HTMLFormElement>(null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <FormDialogContent
        // On touch, don't pop the keyboard over the form straight away.
        initialFocus={(type) =>
          type === 'touch'
            ? true
            : (formRef.current?.querySelector<HTMLElement>(
                `[name="${focusField}"]`,
              ) ?? true)
        }
      >
        {/* Remount on each open so the fields show the receipt as it is now */}
        {open && (
          <EditForm
            formRef={formRef}
            receipt={receipt}
            resolves={resolves}
            onDone={() => onOpenChange(false)}
          />
        )}
      </FormDialogContent>
    </Dialog>
  )
}

type EditFormProps = {
  formRef: RefObject<HTMLFormElement | null>
  receipt: Receipt
  resolves?: ReviewIssue
  onDone: () => void
}

function EditForm({ formRef, receipt, resolves, onDone }: EditFormProps) {
  const isManual = receipt.source === 'manual'
  const form = useForm<EditReceiptForm, unknown, EditReceiptValues>({
    resolver: zodResolver(editReceiptSchema),
    mode: 'onTouched',
    defaultValues: toEditForm(receipt),
  })
  const { register, handleSubmit, formState } = form
  const { errors, isDirty, isSubmitting } = formState

  const save = (values: EditReceiptValues) => {
    if (!isDirty && !resolves) return onDone()

    // Changing a flagged field, or saving from its flag, counts as checking it.
    const checked = issuesFixedByEdit(receipt, values)
    if (resolves && !checked.includes(resolves)) checked.push(resolves)
    const review = resolveIssues(receipt, checked)
    const before = receipt

    updateReceipt(receipt.id, { ...values, ...review })
    toast.success(
      review.status === 'processed' && receipt.status === 'needs_review'
        ? 'Saved and marked as reviewed'
        : 'Receipt updated',
      {
        description: `${values.merchant} · ${formatCurrency(values.total)}`,
        action: { label: 'Undo', onClick: () => revertReceipt(before) },
      },
    )
    onDone()
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit(save)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <DialogHeader className="px-5 pt-5 pb-4">
        <DialogTitle className="text-lg">
          {isManual ? 'Edit expense' : 'Edit receipt'}
        </DialogTitle>
        <DialogDescription>
          {resolves
            ? `${ISSUE_HELP[resolves]} Saving marks it as checked.`
            : isManual
              ? 'Change anything you entered.'
              : 'Fix anything the AI read wrong. Check it against the photo.'}
        </DialogDescription>
      </DialogHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pb-5">
        <FormField
          label={isManual ? 'Name' : 'Store'}
          error={errors.merchant?.message}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              {...register('merchant')}
              autoComplete="off"
              className="h-10"
            />
          )}
        </FormField>

        <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:gap-3">
          <FormField label="Total" error={errors.total?.message}>
            {(fieldProps) => (
              <AmountInput {...fieldProps} {...register('total')} />
            )}
          </FormField>

          <FormField label="Date" error={errors.date?.message}>
            {(fieldProps) => (
              <Input
                {...fieldProps}
                {...register('date')}
                type="date"
                max={todayIso()}
                className="h-12 rounded-xl sm:w-40"
              />
            )}
          </FormField>
        </div>

        <CategoryPicker
          registration={register('category')}
          error={errors.category?.message}
        />

        <FormField label="Note" optional error={errors.note?.message}>
          {(fieldProps) => (
            <Textarea
              {...fieldProps}
              {...register('note')}
              rows={2}
              placeholder="Anything to remember about it"
              className="min-h-0 resize-none"
            />
          )}
        </FormField>
      </div>

      <DialogFooter className="mx-0 mb-0 grid grid-cols-2 rounded-none px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex">
        <Button
          type="button"
          variant="outline"
          className="h-10"
          onClick={onDone}
        >
          Cancel
        </Button>
        <Button type="submit" className="h-10 px-4" disabled={isSubmitting}>
          Save changes
        </Button>
      </DialogFooter>
    </form>
  )
}
