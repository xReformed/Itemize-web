import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { type Control, useForm, useWatch } from 'react-hook-form'
import { useLocation } from 'react-router'
import { toast } from 'sonner'
import { DashboardCard } from '@/components/DashboardCard'
import { AmountInput } from '@/components/form/AmountInput'
import { FormField } from '@/components/form/FormField'
import { QueryCard } from '@/components/QueryCard'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { useProfile, useUpdateProfile } from '@/hooks/useAccount'
import { useBudgetSummary } from '@/hooks/useDashboard'
import { cn } from '@/lib/utils'
import type { Profile, ProfileUpdate } from '@/types/account'
import type { Cents } from '@/types/money'
import { describeError, fieldError } from '@/utils/errors'
import { formatCurrency } from '@/utils/format'
import { centsToInput } from '@/utils/formSchemas'
import {
  type BudgetForm as BudgetFormValues,
  budgetSchema,
  type BudgetValues,
} from '../utils/settingsSchemas'
import { SettingsFooter } from './SettingsSection'

/** The monthly budget that the dashboard's Budget Left card counts down from. */
export function BudgetSettings() {
  const profile = useProfile()

  return (
    <QueryCard query={profile} title="Monthly budget" className="min-h-51">
      {(data) => <BudgetForm profile={data} />}
    </QueryCard>
  )
}

const toInput = (budget?: Cents) => (budget ? centsToInput(budget) : '')

function BudgetForm({ profile }: { profile: Profile }) {
  // Arriving from the dashboard's "Set one" link puts the cursor straight in the field.
  const { hash } = useLocation()
  const save = useUpdateProfile()
  const form = useForm<BudgetFormValues, unknown, BudgetValues>({
    resolver: zodResolver(budgetSchema),
    mode: 'onTouched',
    defaultValues: { monthlyBudget: toInput(profile.monthlyBudget) },
  })
  const { register, handleSubmit, formState } = form
  const { errors, isDirty } = formState

  const saveBudget = (changes: Pick<ProfileUpdate, 'monthlyBudget'>) =>
    save.mutate(changes, {
      onSuccess: (saved) => {
        form.reset({ monthlyBudget: toInput(saved.monthlyBudget) })
        toast.success(saved.monthlyBudget ? 'Budget saved' : 'Budget removed', {
          description: saved.monthlyBudget
            ? `Budget Left on your dashboard now counts down from ${formatCurrency(saved.monthlyBudget)}.`
            : 'Your dashboard shows what you’ve spent this month instead.',
        })
      },
      onError: (error) => {
        const message = fieldError(error, 'monthlyBudget')
        if (message) {
          form.setError('monthlyBudget', { message }, { shouldFocus: true })
        } else {
          toast.error('Couldn’t save your budget', {
            description: describeError(error),
          })
        }
      },
    })

  return (
    <DashboardCard>
      <form noValidate onSubmit={handleSubmit(saveBudget)} className="contents">
        <CardContent className="flex flex-col gap-4">
          <FormField
            label="Budget for each month"
            optional
            error={errors.monthlyBudget?.message}
          >
            {(fieldProps) => (
              <AmountInput
                {...fieldProps}
                {...register('monthlyBudget')}
                autoFocus={hash === '#budget'}
                className="sm:max-w-sm"
              />
            )}
          </FormField>
          <BudgetPreview control={form.control} />
        </CardContent>

        <SettingsFooter hint="Leave it empty for no budget.">
          {profile.monthlyBudget !== undefined && (
            <Button
              type="button"
              variant="ghost"
              disabled={save.isPending}
              onClick={() => saveBudget({ monthlyBudget: null })}
              className="text-muted-foreground hover:text-danger"
            >
              Remove budget
            </Button>
          )}
          <Button type="submit" disabled={!isDirty || save.isPending}>
            {save.isPending && (
              <LoaderCircle className="animate-spin" aria-hidden />
            )}
            {save.isPending ? 'Saving…' : 'Save'}
          </Button>
        </SettingsFooter>
      </form>
    </DashboardCard>
  )
}

/** This month's spending against the budget being typed, so you can see what it means before saving. */
function BudgetPreview({
  control,
}: {
  control: Control<BudgetFormValues, unknown, BudgetValues>
}) {
  const { data: month } = useBudgetSummary()
  const typed = useWatch({ control, name: 'monthlyBudget' })
  if (!month) return null

  const parsed = budgetSchema.shape.monthlyBudget.safeParse(typed)
  const budget = parsed.success ? parsed.data : null
  const spent = formatCurrency(month.spent)

  if (!budget) {
    return (
      <p className="text-xs text-muted-foreground">
        You’ve spent {spent} so far this month.
      </p>
    )
  }

  const left = budget - month.spent
  return (
    <div className="flex flex-col gap-2 sm:max-w-sm">
      <div
        className="h-1.5 overflow-hidden rounded-full bg-secondary"
        aria-hidden
      >
        <div
          className={cn(
            'h-full rounded-full',
            left < 0 ? 'bg-danger' : 'bg-brand',
          )}
          style={{ width: `${Math.min(month.spent / budget, 1) * 100}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        This month: {spent} spent ·{' '}
        {left < 0 ? (
          <span className="text-danger">
            {formatCurrency(-left)} over this budget
          </span>
        ) : (
          `${formatCurrency(left)} left`
        )}
      </p>
    </div>
  )
}
