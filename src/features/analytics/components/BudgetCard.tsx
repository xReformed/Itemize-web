import { Camera, Eye, EyeOff, Sparkles, Upload, Wallet, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import {
  CardHeading,
  CardMenuButton,
  DashboardCard,
} from '@/components/DashboardCard'
import { Button, buttonVariants } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { BudgetSummary } from '@/types/analytics'
import { CURRENCY_SYMBOL, formatCurrency, formatPercent } from '@/utils/format'

const chipClass =
  'inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs text-foreground/90'

export function BudgetCard({ budget }: { budget: BudgetSummary }) {
  const [hidden, setHidden] = useState(false)
  // Until a budget is set, show what's been spent instead of what's left.
  const limit = budget.budget
  const hasBudget = limit !== undefined && limit > 0
  const amount = hasBudget ? limit - budget.spent : budget.spent

  return (
    <DashboardCard className="glow-budget">
      <CardHeading
        icon={Wallet}
        title="Budget Left"
        action={<CardMenuButton />}
      />
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <p className="text-3xl font-semibold tracking-tight">
              {hidden ? `${CURRENCY_SYMBOL}•••••` : formatCurrency(amount)}
            </p>
            {!hasBudget && (
              <span className="text-sm text-muted-foreground">spent</span>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label={hidden ? 'Show amount' : 'Hide amount'}
              onClick={() => setHidden((h) => !h)}
            >
              {hidden ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          <p className="flex items-center gap-1.5 text-sm">
            <Sparkles className="size-4 text-muted-foreground" aria-hidden />
            <span className="font-semibold">{budget.itemsItemized}</span>
            <span className="text-muted-foreground">items</span>
          </p>
        </div>

        {hasBudget ? (
          <p className={chipClass}>
            <Zap className="size-3.5" aria-hidden />
            {`${formatPercent(budget.spent / limit)} of your ${formatCurrency(limit, { whole: true })} budget used`}
          </p>
        ) : (
          <Link
            to="/settings#budget"
            className={cn(chipClass, 'transition-colors hover:bg-white/15')}
          >
            <Zap className="size-3.5" aria-hidden />
            No monthly budget yet ·
            <span className="font-medium text-foreground">Set one</span>
          </Link>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/scan"
            className={cn(buttonVariants({ size: 'lg' }), 'h-10 rounded-xl')}
          >
            <Camera />
            Scan Receipt
          </Link>
          <Link
            to="/scan"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'lg' }),
              'h-10 rounded-xl',
            )}
          >
            <Upload />
            Upload
          </Link>
        </div>
      </CardContent>
    </DashboardCard>
  )
}
