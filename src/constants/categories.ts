import type { Category } from '@/types/receipt'

/**
 * Stacking order (bottom → top) and legend order for category charts.
 * The order matters: it keeps the two closest hues (blue, violet) from touching.
 */
export const CATEGORY_ORDER: Category[] = ['groceries', 'dining', 'transport']

export const CATEGORY_META: Record<
  Category,
  { label: string; fillClass: string }
> = {
  groceries: { label: 'Groceries', fillClass: 'bg-chart-1' },
  dining: { label: 'Dining', fillClass: 'bg-chart-2' },
  transport: { label: 'Transport', fillClass: 'bg-chart-3' },
}
