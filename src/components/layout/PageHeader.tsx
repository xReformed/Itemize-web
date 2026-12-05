import { Bell, Search, Settings } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { currentUser } from '@/mocks/data/user'

type PageHeaderProps = {
  title: string
  description?: string
}

export function PageHeader({ title, description }: PageHeaderProps) {
  const initials = currentUser.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <div role="search" className="relative mr-1.5 hidden md:block">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="text"
            placeholder="Search receipts..."
            aria-label="Search receipts"
            className="h-9 w-64 rounded-full bg-card pr-12 pl-9 dark:bg-card"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-border px-1.5 py-px font-sans text-[10px] font-medium text-muted-foreground">
            ⌘K
          </kbd>
        </div>

        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Settings"
          className="rounded-full text-muted-foreground"
        >
          <Settings />
        </Button>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Notifications"
          className="relative rounded-full text-muted-foreground"
        >
          <Bell />
          <span
            className="absolute top-2 right-2.5 size-2 rounded-full bg-danger ring-2 ring-background"
            aria-hidden
          />
        </Button>

        <div className="ml-1.5 flex items-center gap-2.5">
          <Avatar size="lg">
            <AvatarFallback className="bg-brand/20 font-medium text-brand">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden text-sm font-medium sm:inline">
            {currentUser.name}
          </span>
        </div>
      </div>
    </header>
  )
}
