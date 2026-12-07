import { CATEGORY_META } from '@/constants/categories'
import { cn } from '@/lib/utils'
import type { Category } from '@/types/receipt'

/** Category name with its chart swatch, so it matches the legends. */
export function CategoryLabel({
  category,
  className,
}: {
  category: Category
  className?: string
}) {
  const { label, fillClass } = CATEGORY_META[category]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-muted-foreground',
        className,
      )}
    >
      <span
        className={cn('size-2 shrink-0 rounded-xs', fillClass)}
        aria-hidden
      />
      {label}
    </span>
  )
}
