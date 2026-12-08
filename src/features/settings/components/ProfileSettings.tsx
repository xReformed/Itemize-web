import { zodResolver } from '@hookform/resolvers/zod'
import { BadgeCheck, LoaderCircle } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { DashboardCard } from '@/components/DashboardCard'
import { FormField } from '@/components/form/FormField'
import { QueryCard } from '@/components/QueryCard'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useProfile, useUpdateProfile } from '@/hooks/useAccount'
import { useCurrentUser } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types/account'
import { describeError, fieldError } from '@/utils/errors'
import { formatDate } from '@/utils/format'
import {
  type ProfileForm as ProfileFormValues,
  profileSchema,
  type ProfileValues,
} from '../utils/settingsSchemas'
import { SettingsFooter } from './SettingsSection'

/** Display name, and the email you sign in with. */
export function ProfileSettings() {
  const profile = useProfile()

  return (
    <QueryCard query={profile} title="Profile" className="min-h-58">
      {(data) => <ProfileForm profile={data} />}
    </QueryCard>
  )
}

function ProfileForm({ profile }: { profile: Profile }) {
  const { data: user } = useCurrentUser()
  const email = user?.email ?? ''
  const save = useUpdateProfile()
  const form = useForm<ProfileFormValues, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: { displayName: profile.displayName ?? '' },
  })
  const { register, handleSubmit, formState } = form
  const { errors, isDirty } = formState
  // Preview the name as it's typed; with none, the header shows the email.
  const typedName = useWatch({ control: form.control, name: 'displayName' })
  const shownName = typedName.trim() || email

  const submit = ({ displayName }: ProfileValues) =>
    save.mutate(
      { displayName },
      {
        onSuccess: (saved) => {
          form.reset({ displayName: saved.displayName ?? '' })
          toast.success(saved.displayName ? 'Name saved' : 'Name removed', {
            description: saved.displayName
              ? `“${saved.displayName}” now shows at the top of every page.`
              : 'Your email shows at the top of every page instead.',
          })
        },
        onError: (error) => {
          const message = fieldError(error, 'displayName')
          if (message) {
            form.setError('displayName', { message }, { shouldFocus: true })
          } else {
            toast.error('Couldn’t save your name', {
              description: describeError(error),
            })
          }
        },
      },
    )

  return (
    <DashboardCard>
      <form noValidate onSubmit={handleSubmit(submit)} className="contents">
        <CardContent className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Avatar className="size-14">
              <AvatarFallback className="bg-brand/20 text-xl font-medium text-brand">
                {shownName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold">{shownName}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Member since {formatDate(profile.createdAt, 'MMMM yyyy')}
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Display name"
              optional
              error={errors.displayName?.message}
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  {...register('displayName')}
                  autoComplete="name"
                  placeholder="e.g. Juan dela Cruz"
                  className="h-10"
                />
              )}
            </FormField>

            <FormField label="Email">
              {(fieldProps) => (
                <div className="relative">
                  <Input
                    {...fieldProps}
                    value={email}
                    readOnly
                    className={cn(
                      'h-10 bg-transparent text-muted-foreground dark:bg-transparent',
                      user?.isEmailConfirmed && 'pr-24',
                    )}
                  />
                  {user?.isEmailConfirmed && (
                    <span className="absolute top-1/2 right-3 inline-flex -translate-y-1/2 items-center gap-1 text-xs font-medium text-success">
                      <BadgeCheck className="size-3.5" aria-hidden />
                      Verified
                    </span>
                  )}
                </div>
              )}
            </FormField>
          </div>
        </CardContent>

        <SettingsFooter hint="Your name shows at the top of every page. Leave it empty to show your email.">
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
