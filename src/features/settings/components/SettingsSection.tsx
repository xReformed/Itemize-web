import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { CardFooter } from '@/components/ui/card'

type SettingsSectionProps = {
  /** Lets other pages link straight to it, e.g. /settings#budget. */
  id: string
  icon: LucideIcon
  title: string
  description: string
  children: ReactNode
}

/** One group of settings: what it's for on the left, its card on the right (stacked on small screens). */
export function SettingsSection({
  id,
  icon: Icon,
  title,
  description,
  children,
}: SettingsSectionProps) {
  const headingId = `${id}-heading`

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="grid scroll-mt-6 gap-4 py-8 first:pt-2 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-10"
    >
      <div className="max-w-md">
        <h2
          id={headingId}
          className="flex items-center gap-2 text-sm font-medium"
        >
          <Icon className="size-4 text-muted-foreground" aria-hidden />
          {title}
        </h2>
        <p className="mt-1.5 text-sm text-pretty text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** A settings card's bottom bar: an optional hint, then its buttons on the right. */
export function SettingsFooter({
  hint,
  children,
}: {
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <CardFooter className="flex-wrap justify-end gap-x-4 gap-y-3 bg-white/2 py-3">
      {hint && <p className="mr-auto text-xs text-muted-foreground">{hint}</p>}
      <div className="flex items-center gap-2">{children}</div>
    </CardFooter>
  )
}
