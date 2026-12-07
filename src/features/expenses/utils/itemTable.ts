import { CATEGORY_META, CATEGORY_ORDER } from '@/constants/categories'
import type { Category } from '@/types/receipt'
import type { ItemSummary } from './expenseAnalytics'

export type ItemSortField = 'total' | 'count' | 'avg'
export type ItemSort = `${ItemSortField}_${'desc' | 'asc'}`
export type ItemCategoryFilter = 'all' | Category

export const ITEM_PAGE_SIZE = 10

export const ITEM_SORT_OPTIONS: { value: ItemSort; label: string }[] = [
  { value: 'total_desc', label: 'Most spent' },
  { value: 'total_asc', label: 'Least spent' },
  { value: 'count_desc', label: 'Bought most often' },
  { value: 'avg_desc', label: 'Highest price' },
  { value: 'avg_asc', label: 'Lowest price' },
]

export const ITEM_CATEGORY_OPTIONS: {
  value: ItemCategoryFilter
  label: string
}[] = [
  { value: 'all', label: 'All categories' },
  ...CATEGORY_ORDER.map((c) => ({ value: c, label: CATEGORY_META[c].label })),
]

const SORT_KEY: Record<ItemSortField, (item: ItemSummary) => number> = {
  total: (item) => item.total,
  count: (item) => item.count,
  avg: (item) => item.avgPrice,
}

export function filterAndSortItems(
  items: ItemSummary[],
  {
    q,
    category,
    sort,
  }: { q: string; category: ItemCategoryFilter; sort: ItemSort },
) {
  const query = q.trim().toLowerCase()
  const [field, direction] = sort.split('_') as [ItemSortField, 'desc' | 'asc']
  const key = SORT_KEY[field]

  return items
    .filter(
      (item) =>
        (category === 'all' || item.category === category) &&
        (query === '' ||
          item.name.toLowerCase().includes(query) ||
          item.merchants.some((m) => m.toLowerCase().includes(query))),
    )
    .sort((a, b) => {
      const diff = direction === 'desc' ? key(b) - key(a) : key(a) - key(b)
      // Ties (common for "bought once") fall back to amount spent, then name.
      return diff || b.total - a.total || a.name.localeCompare(b.name)
    })
}
