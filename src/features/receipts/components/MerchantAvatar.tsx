import { cn } from '@/lib/utils'

const tones = [
  'bg-blue-500/15 text-blue-300',
  'bg-emerald-500/15 text-emerald-300',
  'bg-violet-500/15 text-violet-300',
  'bg-amber-500/15 text-amber-300',
  'bg-rose-500/15 text-rose-300',
  'bg-cyan-500/15 text-cyan-300',
]

/** Same merchant name → same color, every render. */
function toneFor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return tones[Math.abs(hash) % tones.length]
}

type MerchantAvatarProps = {
  name: string
  className?: string
}

export function MerchantAvatar({ name, className }: MerchantAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ring-1 ring-white/5 ring-inset',
        toneFor(name),
        className,
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
