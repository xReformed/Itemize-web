import { Navigate, useSearchParams } from 'react-router'
import logoUrl from '@/assets/logo.png'
import { DashboardCard } from '@/components/DashboardCard'
import { CardContent } from '@/components/ui/card'
import { LoginForm, safeReturnPath } from '@/features/auth'
import { useCurrentUser } from '@/hooks/useAuth'
import { DEMO_ACCOUNT } from '@/mocks/data/demoAccount'

export function LoginPage() {
  const { data: user } = useCurrentUser()
  const [params] = useSearchParams()

  // Signed in (already, or just now): carry on to the page you came for.
  if (user) return <Navigate to={safeReturnPath(params.get('next'))} replace />

  return (
    <main className="relative grid min-h-svh place-items-center overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-64 left-1/2 size-[720px] -translate-x-1/2 rounded-full bg-brand/12 blur-3xl"
      />

      <div className="relative w-full max-w-sm">
        <div className="flex items-center justify-center gap-2.5">
          <img src={logoUrl} alt="" className="size-10" />
          <span className="text-xl font-semibold tracking-tight">Itemize</span>
        </div>

        <DashboardCard className="mt-8 shadow-2xl shadow-black/40">
          <CardContent className="px-6 py-3">
            <h1 className="text-xl font-semibold tracking-tight">
              Welcome back
            </h1>
            <p className="mt-1 mb-6 text-sm text-muted-foreground">
              Sign in to see your receipts and spending.
            </p>
            <LoginForm />
          </CardContent>
        </DashboardCard>

        {import.meta.env.DEV && (
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Dev demo account:{' '}
            <span className="text-foreground">{DEMO_ACCOUNT.email}</span> /{' '}
            <span className="text-foreground">{DEMO_ACCOUNT.password}</span>
          </p>
        )}
      </div>
    </main>
  )
}
