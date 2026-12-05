import { useSearchParams } from 'react-router'
import {
  CATEGORY_OPTIONS,
  DEFAULT_FILTERS,
  optionValues,
  PERIOD_OPTIONS,
  type ReceiptFilters,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from '../utils/receiptFilters'

function pick<T extends string>(
  value: string | null,
  allowed: readonly T[],
  fallback: T,
): T {
  return value !== null && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback
}

/**
 * Receipt filters live in the URL (?q=&status=&category=&period=&sort=&page=)
 * so they survive refreshes and other pages can link to a filtered view.
 */
export function useReceiptFilters() {
  const [params, setParams] = useSearchParams()

  const filters: ReceiptFilters = {
    q: params.get('q') ?? DEFAULT_FILTERS.q,
    status: pick(params.get('status'), optionValues(STATUS_OPTIONS), DEFAULT_FILTERS.status),
    category: pick(params.get('category'), optionValues(CATEGORY_OPTIONS), DEFAULT_FILTERS.category),
    period: pick(params.get('period'), optionValues(PERIOD_OPTIONS), DEFAULT_FILTERS.period),
    sort: pick(params.get('sort'), optionValues(SORT_OPTIONS), DEFAULT_FILTERS.sort),
    page: Math.max(1, Math.floor(Number(params.get('page'))) || 1),
  }

  function setFilters(patch: Partial<ReceiptFilters>) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const key of Object.keys(patch) as (keyof ReceiptFilters)[]) {
          const value = patch[key]
          if (value === undefined || value === DEFAULT_FILTERS[key]) {
            next.delete(key)
          } else {
            next.set(key, String(value))
          }
        }
        // Any filter change starts over from the first page.
        if (!('page' in patch)) next.delete('page')
        return next
      },
      { replace: true },
    )
  }

  function clearFilters() {
    setParams({}, { replace: true })
  }

  return { filters, setFilters, clearFilters }
}
