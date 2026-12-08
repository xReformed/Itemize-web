import { zodResolver } from '@hookform/resolvers/zod'
import {
  Bike,
  Bus,
  BusFront,
  Car,
  type LucideIcon,
  TrainFront,
  TramFront,
} from 'lucide-react'
import {
  type BaseSyntheticEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useRef,
  useState,
} from 'react'
import { useForm, useWatch } from 'react-hook-form'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import {
  addManualExpense,
  lastManualAmount,
  removeReceipt,
  useReceipts,
} from '@/mocks/receiptStore'
import type { ManualExpenseInput } from '@/types/expense'
import { formatCurrency, formatDate } from '@/utils/format'
import { centsToInput, todayIso, yesterdayIso } from '@/utils/formSchemas'
import {
  COMMUTE_PICKS,
  type ManualExpenseForm,
  manualExpenseSchema,
} from '../utils/manualExpense'

const PICK_ICONS: Record<string, LucideIcon> = {
  Jeepney: Bus,
  Bus: BusFront,
  'MRT/LRT': TrainFront,
  Tricycle: Bike,
  Grab: Car,
}

type AddExpenseDialogProps = {
  /** The button that opens the form; its contents come from children. */
  trigger: ReactElement
  children: ReactNode
}

/** Add spending that has no receipt, like fares and tips. A centered dialog, or a bottom sheet on phones. */
export function AddExpenseDialog({ trigger, children }: AddExpenseDialogProps) {
  const [open, setOpen] = useState(false)
  const amountRef = useRef<HTMLInputElement>(null)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>{children}</DialogTrigger>
      <FormDialogContent
        // Typing the amount is the first thing everyone does; on touch, wait so the keyboard doesn't cover the quick picks.
        initialFocus={(type) => (type === 'touch' ? true : amountRef.current)}
      >
        {/* Remount on each open so the form starts fresh */}
        {open && (
          <ExpenseForm amountRef={amountRef} onDone={() => setOpen(false)} />
        )}
      </FormDialogContent>
    </Dialog>
  )
}

type ExpenseFormProps = {
  amountRef: RefObject<HTMLInputElement | null>
  onDone: () => void
}

function ExpenseForm({ amountRef, onDone }: ExpenseFormProps) {
  const receipts = useReceipts()
  const form = useForm<ManualExpenseForm, unknown, ManualExpenseInput>({
    resolver: zodResolver(manualExpenseSchema),
    mode: 'onTouched',
    defaultValues: {
      amount: '',
      description: '',
      category: 'transport',
      date: todayIso(),
      paidTo: '',
      note: '',
    },
  })
  const { register, handleSubmit, setValue, reset, formState } = form
  const { errors, isSubmitting } = formState
  const [description, category, date] = useWatch({
    control: form.control,
    name: ['description', 'category', 'date'],
  })

  const amountField = register('amount')

  const save = (input: ManualExpenseInput, event?: BaseSyntheticEvent) => {
    // Which submit button was pressed: Add expense, or Save & add another.
    const submitter = (event?.nativeEvent as SubmitEvent | undefined)?.submitter
    const addAnother = submitter?.getAttribute('value') === 'another'

    const receipt = addManualExpense(input)
    toast.success('Expense added', {
      description: `${formatCurrency(input.amount)} · ${input.description} · ${dayLabel(input.date)}`,
      action: { label: 'Undo', onClick: () => removeReceipt(receipt.id) },
    })

    if (addAnother) {
      // Keep the date and category; most people log a few fares from the same day.
      reset({
        ...form.getValues(),
        amount: '',
        description: '',
        paidTo: '',
        note: '',
      })
      // reset() re-registers the fields on the next render; focus after that.
      requestAnimationFrame(() => form.setFocus('amount'))
    } else {
      onDone()
    }
  }

  const pickCommute = (label: string, fare: number) => {
    const options = { shouldValidate: true, shouldDirty: true }
    setValue('description', label, options)
    setValue('category', 'transport', options)
    setValue('amount', centsToInput(fare), options)
    form.setFocus('amount', { shouldSelect: true })
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(save)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <DialogHeader className="px-5 pt-5 pb-4">
        <DialogTitle className="text-lg">Add expense</DialogTitle>
        <DialogDescription>
          For spending without a receipt, like fares and tips.
        </DialogDescription>
      </DialogHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pb-5">
        <fieldset>
          <legend className="mb-2 text-xs font-medium text-muted-foreground">
            Quick add · Commute
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {COMMUTE_PICKS.map(({ label, fare }) => {
              const amount = lastManualAmount(receipts, label) ?? fare
              const Icon = PICK_ICONS[label] ?? TramFront
              const isActive = description === label && category === 'transport'
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => pickCommute(label, amount)}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 transition-colors',
                    isActive
                      ? 'bg-brand/15 text-foreground ring-brand/60'
                      : 'bg-secondary text-secondary-foreground ring-border hover:bg-accent',
                  )}
                >
                  <Icon
                    className="size-3.5 text-muted-foreground"
                    aria-hidden
                  />
                  {label}
                  <span className="text-muted-foreground tabular-nums">
                    {formatCurrency(amount, { whole: amount % 100 === 0 })}
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <FormField label="Amount" error={errors.amount?.message}>
          {(fieldProps) => (
            <AmountInput
              {...fieldProps}
              {...amountField}
              ref={(element) => {
                amountField.ref(element)
                amountRef.current = element
              }}
            />
          )}
        </FormField>

        <FormField label="What was it for?" error={errors.description?.message}>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              {...register('description')}
              placeholder="e.g. Jeepney to work"
              autoComplete="off"
              className="h-10"
            />
          )}
        </FormField>

        <CategoryPicker
          registration={register('category')}
          error={errors.category?.message}
        />

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
          <FormField label="Date" error={errors.date?.message}>
            {(fieldProps) => (
              <div className="flex flex-col gap-1.5">
                <Input
                  {...fieldProps}
                  {...register('date')}
                  type="date"
                  max={todayIso()}
                  className="h-10"
                />
                <div className="flex gap-1.5">
                  {[
                    { label: 'Today', value: todayIso() },
                    { label: 'Yesterday', value: yesterdayIso() },
                  ].map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      aria-pressed={date === option.value}
                      onClick={() =>
                        setValue('date', option.value, { shouldValidate: true })
                      }
                      className={cn(
                        'rounded-md px-2 py-0.5 text-xs transition-colors',
                        date === option.value
                          ? 'bg-secondary text-foreground'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </FormField>

          <FormField label="Paid to" optional error={errors.paidTo?.message}>
            {(fieldProps) => (
              <Input
                {...fieldProps}
                {...register('paidTo')}
                placeholder="e.g. Grab, a store"
                autoComplete="off"
                className="h-10"
              />
            )}
          </FormField>
        </div>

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

      {/* Phones: the two save buttons side by side; the sheet's X already cancels. */}
      <DialogFooter className="mx-0 mb-0 grid grid-cols-2 rounded-none px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex">
        <Button
          type="button"
          variant="ghost"
          className="h-10 max-sm:hidden sm:mr-auto"
          onClick={onDone}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="outline"
          className="h-10"
          disabled={isSubmitting}
          name="intent"
          value="another"
        >
          Save & add another
        </Button>
        <Button
          type="submit"
          className="h-10 px-4"
          disabled={isSubmitting}
          name="intent"
          value="add"
        >
          Add expense
        </Button>
      </DialogFooter>
    </form>
  )
}

/** "Today", "Yesterday" or "Dec 3" for the confirmation toast. */
function dayLabel(date: string) {
  if (date === todayIso()) return 'Today'
  if (date === yesterdayIso()) return 'Yesterday'
  return formatDate(date, 'MMM d')
}
