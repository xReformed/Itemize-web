import { TriangleAlert } from 'lucide-react'
import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'

/** Shown when a page throws while rendering, instead of a blank screen. */
export function RouteErrorPage() {
  const error = useRouteError()
  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : String(error)

  return (
    <div className="grid min-h-[70svh] place-items-center px-6 text-center">
      <div className="flex max-w-md flex-col items-center">
        <span className="grid size-12 place-items-center rounded-full bg-danger/10 text-danger">
          <TriangleAlert className="size-5" aria-hidden />
        </span>
        <h1 className="mt-4 text-lg font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          This page ran into a problem. Reloading usually fixes it.
        </p>
        {/* The actual error, for whoever is building the app. */}
        {import.meta.env.DEV && (
          <pre className="mt-4 max-w-full overflow-x-auto rounded-lg bg-secondary px-3 py-2 text-left text-xs whitespace-pre-wrap text-muted-foreground">
            {detail}
          </pre>
        )}
        <div className="mt-5 flex gap-2">
          <Button onClick={() => window.location.reload()}>Reload</Button>
          <Link to="/" className={buttonVariants({ variant: 'outline' })}>
            Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
