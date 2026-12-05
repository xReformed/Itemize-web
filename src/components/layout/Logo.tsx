import { Link } from 'react-router'
import logoUrl from '@/assets/logo.png'
import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5', className)}>
      {/* Decorative: the "Itemize" text next to it names the link */}
      <img src={logoUrl} alt="" width={36} height={36} className="size-9" />
      <span className="text-lg font-semibold tracking-tight">Itemize</span>
    </Link>
  )
}
