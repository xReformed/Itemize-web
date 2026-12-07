import { useSearchParams } from 'react-router'
import { type ExpensePeriod, PERIOD_OPTIONS } from '../utils/expenseAnalytics'
import {
  ITEM_CATEGORY_OPTIONS,
  ITEM_SORT_OPTIONS,
  type ItemCategoryFilter,
  type ItemSort,
} from '../utils/itemTable'

export interface ExpenseFilters {
  period: ExpensePeriod
  /** The rest only narrow the item table. */
  q: string
  category: ItemCategoryFilter
  sort: ItemSort
  page: number
}

const DEFAULTS: ExpenseFilters = {
  period: '30d',
  q: '',
  category: 'all',
  sort: 'total_desc',
  page: 1,
}

function pick<T extends string>(
  value: string | null,
  options: { value: T }[],
  fallback: T,
): T {
  return options.find((o) => o.value === value)?.value ?? fallback
}

/** Lives in the URL (?period=&q=&category=&sort=&page=) like the receipt filters. */
export function useExpenseFilters() {
  const [params, setParams] = useSearchParams()

  const filters: ExpenseFilters = {
    period: pick(params.get('period'), PERIOD_OPTIONS, DEFAULTS.period),
    q: params.get('q') ?? DEFAULTS.q,
    category: pick(
      params.get('category'),
      ITEM_CATEGORY_OPTIONS,
      DEFAULTS.category,
    ),
    // The mobile sort select only lists some sorts; the table headers can set the rest.
    sort: pick(
      params.get('sort'),
      [...ITEM_SORT_OPTIONS, { value: 'count_asc' as const }],
      DEFAULTS.sort,
    ),
    page: Math.max(1, Math.floor(Number(params.get('page'))) || 1),
  }

  function setFilters(patch: Partial<ExpenseFilters>) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const key of Object.keys(patch) as (keyof ExpenseFilters)[]) {
          const value = patch[key]
          if (value === undefined || value === DEFAULTS[key]) next.delete(key)
          else next.set(key, String(value))
        }
        if (!('page' in patch)) next.delete('page')
        return next
      },
      { replace: true },
    )
  }

  return { filters, setFilters }
}
