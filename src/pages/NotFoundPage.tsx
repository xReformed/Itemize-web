import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function NotFoundPage() {
  return (
    <div className="grid min-h-[70svh] place-items-center text-center">
      <div>
        <p className="text-sm font-medium text-brand">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page doesn&apos;t exist or hasn&apos;t been built yet.
        </p>
        <Link to="/" className={cn(buttonVariants({ size: 'lg' }), 'mt-6')}>
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
