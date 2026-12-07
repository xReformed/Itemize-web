import { CATEGORY_ORDER } from '@/constants/categories'
import type { MonthlySpending } from '@/types/analytics'
import type { Cents } from '@/types/money'

export function monthTotal(month: MonthlySpending): Cents {
  return CATEGORY_ORDER.reduce((sum, c) => sum + month.byCategory[c], 0)
}

/** Round an axis maximum up to a clean step (₱250 by default). */
export function niceScaleMax(max: Cents, step: Cents = 25000): Cents {
  return Math.max(step, Math.ceil(max / step) * step)
}
