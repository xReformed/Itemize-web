import { zodResolver } from '@hookform/resolvers/zod'
import { Circle, CircleCheck, LoaderCircle } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { DashboardCard } from '@/components/DashboardCard'
import { FormField } from '@/components/form/FormField'
import { PasswordInput } from '@/components/form/PasswordInput'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { useChangePassword } from '@/hooks/useAccount'
import { useCurrentUser } from '@/hooks/useAuth'
import { ApiError } from '@/lib/apiClient'
import { cn } from '@/lib/utils'
import { describeError } from '@/utils/errors'
import {
  PASSWORD_RULES,
  type PasswordForm,
  passwordSchema,
  type PasswordValues,
} from '../utils/settingsSchemas'
import { SettingsFooter } from './SettingsSection'

const EMPTY: PasswordForm = {
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
}

/** Change the password, with the rules ticked off while typing. */
export function PasswordSettings() {
  const { data: user } = useCurrentUser()
  const change = useChangePassword()
  const form = useForm<PasswordForm, unknown, PasswordValues>({
    resolver: zodResolver(passwordSchema),
    mode: 'onTouched',
    defaultValues: EMPTY,
  })
  const { register, handleSubmit, formState } = form
  const { errors } = formState
  const newPassword = useWatch({ control: form.control, name: 'newPassword' })

  const submit = (values: PasswordValues) =>
    change.mutate(values, {
      onSuccess: () => {
        form.reset(EMPTY)
        toast.success('Password changed', {
          description:
            'Use it next time you sign in. Your other devices will need to sign in again.',
        })
      },
      onError: (error) => {
        // A 400 says what's wrong with which field; anything else gets a toast.
        if (!(error instanceof ApiError) || error.status !== 400) {
          toast.error('Couldn’t change your password', {
            description: describeError(error),
          })
          return
        }
        const { PasswordMismatch, ...broken } = error.errors
        if (PasswordMismatch) {
          form.setError(
            'oldPassword',
            { message: 'That’s not your current password' },
            { shouldFocus: true },
          )
        }
        // Rules the server enforces that the list here didn't catch, e.g. PasswordTooShort.
        const rules = Object.values(broken).flat()
        if (rules.length > 0) {
          form.setError(
            'newPassword',
            { message: rules.join(' ') },
            { shouldFocus: !PasswordMismatch },
          )
        }
        if (!PasswordMismatch && rules.length === 0) {
          toast.error('Couldn’t change your password', {
            description: describeError(error),
          })
        }
      },
    })

  return (
    <DashboardCard>
      <form noValidate onSubmit={handleSubmit(submit)} className="contents">
        <CardContent className="flex flex-col gap-5">
          {/* Tells password managers which account's password this is. */}
          <input
            type="email"
            name="username"
            autoComplete="username"
            value={user?.email ?? ''}
            readOnly
            hidden
          />

          <div className="sm:w-1/2 sm:pr-2.5">
            <FormField
              label="Current password"
              error={errors.oldPassword?.message}
            >
              {(fieldProps) => (
                <PasswordInput
                  {...fieldProps}
                  {...register('oldPassword')}
                  autoComplete="current-password"
                />
              )}
            </FormField>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="New password" error={errors.newPassword?.message}>
              {(fieldProps) => (
                <PasswordInput
                  {...fieldProps}
                  {...register('newPassword')}
                  autoComplete="new-password"
                />
              )}
            </FormField>
            <FormField
              label="Confirm new password"
              error={errors.confirmPassword?.message}
            >
              {(fieldProps) => (
                <PasswordInput
                  {...fieldProps}
                  {...register('confirmPassword')}
                  autoComplete="new-password"
                />
              )}
            </FormField>
          </div>

          <ul
            aria-label="Your new password needs"
            className="grid gap-x-5 gap-y-2 rounded-xl bg-white/3 p-3.5 ring-1 ring-border sm:grid-cols-2"
          >
            {PASSWORD_RULES.map((rule) => {
              const met = rule.test(newPassword)
              const Icon = met ? CircleCheck : Circle
              return (
                <li
                  key={rule.label}
                  className={cn(
                    'flex items-center gap-2 text-xs transition-colors',
                    met ? 'text-success' : 'text-muted-foreground',
                  )}
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden />
                  {rule.label}
                  <span className="sr-only">{met ? ' (done)' : ''}</span>
                </li>
              )
            })}
          </ul>
        </CardContent>

        <SettingsFooter>
          <Button type="submit" disabled={change.isPending}>
            {change.isPending && (
              <LoaderCircle className="animate-spin" aria-hidden />
            )}
            {change.isPending ? 'Changing…' : 'Change password'}
          </Button>
        </SettingsFooter>
      </form>
    </DashboardCard>
  )
}
