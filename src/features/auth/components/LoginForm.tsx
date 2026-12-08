import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { FormField } from '@/components/form/FormField'
import { PasswordInput } from '@/components/form/PasswordInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLogin } from '@/hooks/useAuth'
import { ApiError } from '@/lib/apiClient'
import type { LoginInput } from '@/types/auth'
import { describeError } from '@/utils/errors'
import {
  type LoginForm as LoginFormValues,
  loginSchema,
} from '../utils/loginSchema'

/** What ASP.NET Identity says when sign-in is refused (the 401's detail), in plain words. */
const REFUSED: Record<string, string> = {
  Failed: 'That email and password don’t match. Try again.',
  LockedOut: 'Too many tries. Wait a few minutes, then try again.',
  NotAllowed: 'Confirm your email first. Look for the link we sent you.',
  RequiresTwoFactor:
    'This account uses two-step sign-in, which the web app doesn’t support yet.',
}

function errorText(error: Error) {
  if (error instanceof ApiError && error.status === 401) {
    return REFUSED[error.message] ?? REFUSED.Failed
  }
  return describeError(error)
}

/** Email and password sign-in. On success the login page sends you on. */
export function LoginForm() {
  const login = useLogin()
  const form = useForm<LoginFormValues, unknown, LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', remember: true },
  })
  const { register, handleSubmit, formState } = form
  const { errors } = formState

  const submit = (input: LoginInput) =>
    login.mutate(input, {
      onError: () => {
        // Keep the email; clear the password so it can be retyped straight away.
        form.resetField('password')
        requestAnimationFrame(() => form.setFocus('password'))
      },
    })

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="flex flex-col gap-5"
    >
      {login.error && (
        <div
          role="alert"
          className="flex gap-2.5 rounded-xl bg-danger/10 px-3.5 py-3 text-sm text-danger ring-1 ring-danger/25"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {errorText(login.error)}
        </div>
      )}

      <FormField label="Email" error={errors.email?.message}>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            {...register('email')}
            type="email"
            inputMode="email"
            autoComplete="username"
            autoFocus
            placeholder="name@example.com"
            className="h-10"
          />
        )}
      </FormField>

      <FormField label="Password" error={errors.password?.message}>
        {(fieldProps) => (
          <PasswordInput
            {...fieldProps}
            {...register('password')}
            autoComplete="current-password"
          />
        )}
      </FormField>

      <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-muted-foreground select-none">
        <input
          type="checkbox"
          {...register('remember')}
          className="size-4 cursor-pointer accent-brand"
        />
        Keep me signed in
      </label>

      <Button type="submit" className="h-10" disabled={login.isPending}>
        {login.isPending && (
          <LoaderCircle className="animate-spin" aria-hidden />
        )}
        {login.isPending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  )
}
