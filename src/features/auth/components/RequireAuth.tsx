import { CloudOff } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router'
import logoUrl from '@/assets/logo.png'
import { Button } from '@/components/ui/button'
import { useCurrentUser } from '@/hooks/useAuth'
import { loginPath } from '../utils/returnPath'

/** Wraps every signed-in page: checks the session first, and sends signed-out visitors to the login page. */
export function RequireAuth() {
  const { data: user, isError, isRefetching, refetch } = useCurrentUser()
  const location = useLocation()

  if (user) return <Outlet />

  if (user === null) {
    return (
      <Navigate to={loginPath(location.pathname + location.search)} replace />
    )
  }

  // Couldn't ask the server at all (it's down, or you're offline): say so rather than guessing.
  if (isError) {
    return (
      <div className="grid min-h-svh place-items-center px-6 text-center">
        <div className="flex flex-col items-center">
          <span className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
            <CloudOff className="size-5" aria-hidden />
          </span>
          <h1 className="mt-4 font-medium">Can’t reach Itemize</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Check your connection, then try again.
          </p>
          <Button
            variant="outline"
            className="mt-5"
            disabled={isRefetching}
            onClick={() => refetch()}
          >
            {isRefetching ? 'Retrying…' : 'Try again'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid min-h-svh place-items-center" aria-busy="true">
      <img src={logoUrl} alt="" className="size-10 animate-pulse" />
      <span className="sr-only">Loading Itemize</span>
    </div>
  )
}
