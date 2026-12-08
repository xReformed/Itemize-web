import { LogOut, Monitor } from 'lucide-react'
import { DashboardCard } from '@/components/DashboardCard'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { useCurrentUser, useLogout } from '@/hooks/useAuth'

/** Sign out of this browser. Also how you sign out on a phone, where there's no sidebar. */
export function SessionSettings() {
  const { data: user } = useCurrentUser()
  const logout = useLogout()

  return (
    <DashboardCard>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-muted-foreground">
            <Monitor className="size-4.5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium">This browser</p>
            <p className="truncate text-xs text-muted-foreground">
              Signed in as {user?.email}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
          className="text-danger hover:text-danger"
        >
          <LogOut />
          {logout.isPending ? 'Signing out…' : 'Sign out'}
        </Button>
      </CardContent>
    </DashboardCard>
  )
}
