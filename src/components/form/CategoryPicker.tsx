import { useId } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { CATEGORY_META, CATEGORY_ORDER } from '@/constants/categories'
import { cn } from '@/lib/utils'

type CategoryPickerProps = {
  /** From react-hook-form: register('category'). */
  registration: UseFormRegisterReturn
  error?: string
}

/** The three categories as a segmented radio group, each with its chart swatch. */
export function CategoryPicker({ registration, error }: CategoryPickerProps) {
  const errorId = useId()

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="mb-2 text-xs font-medium">Category</legend>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-secondary/60 p-1 ring-1 ring-border">
        {CATEGORY_ORDER.map((c) => (
          <label
            key={c}
            className="relative flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground has-checked:bg-card has-checked:text-foreground has-checked:ring-1 has-checked:ring-border has-focus-visible:ring-2 has-focus-visible:ring-ring/60"
          >
            <input
              type="radio"
              value={c}
              {...registration}
              className="sr-only"
            />
            <span
              className={cn('size-2 rounded-xs', CATEGORY_META[c].fillClass)}
              aria-hidden
            />
            {CATEGORY_META[c].label}
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
    </fieldset>
  )
}
