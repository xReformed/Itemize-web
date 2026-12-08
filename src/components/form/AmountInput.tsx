import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { CURRENCY_SYMBOL } from '@/utils/format'

/** A large money field with the ₱ in front. Pair it with amountField from formSchemas. */
export function AmountInput({ className, ...props }: ComponentProps<'input'>) {
  return (
    <div className="relative">
      <span
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xl font-semibold text-muted-foreground"
        aria-hidden
      >
        {CURRENCY_SYMBOL}
      </span>
      <Input
        inputMode="decimal"
        autoComplete="off"
        placeholder="0.00"
        className={cn(
          'h-12 rounded-xl pl-9 text-2xl font-semibold tabular-nums md:text-2xl',
          className,
        )}
        {...props}
      />
    </div>
  )
}
