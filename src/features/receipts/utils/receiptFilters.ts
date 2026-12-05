import { parseISO, startOfDay, subDays } from 'date-fns'
import { CATEGORY_META, CATEGORY_ORDER } from '@/constants/categories'
import type { Category, Receipt, ReceiptStatus } from '@/types/receipt'

export type StatusFilter = 'all' | ReceiptStatus
export type CategoryFilter = 'all' | Category
export type PeriodFilter = 'all' | '7d' | '30d' | '90d'
export type SortOption = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'

export interface ReceiptFilters {
  q: string
  status: StatusFilter
  category: CategoryFilter
  period: PeriodFilter
  sort: SortOption
  page: number
}

export type StatusCounts = Record<StatusFilter, number>

export const PAGE_SIZE = 10

export const DEFAULT_FILTERS: ReceiptFilters = {
  q: '',
  status: 'all',
  category: 'all',
  period: 'all',
  sort: 'date_desc',
  page: 1,
}

type Option<T> = { value: T; label: string }

export const STATUS_OPTIONS: Option<StatusFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'needs_review', label: 'Needs review' },
  { value: 'processed', label: 'Processed' },
]

export const CATEGORY_OPTIONS: Option<CategoryFilter>[] = [
  { value: 'all', label: 'All categories' },
  ...CATEGORY_ORDER.map((c) => ({ value: c, label: CATEGORY_META[c].label })),
]

export const PERIOD_OPTIONS: Option<PeriodFilter>[] = [
  { value: 'all', label: 'All time' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
]

export const SORT_OPTIONS: Option<SortOption>[] = [
  { value: 'date_desc', label: 'Newest first' },
  { value: 'date_asc', label: 'Oldest first' },
  { value: 'amount_desc', label: 'Highest amount' },
  { value: 'amount_asc', label: 'Lowest amount' },
]

const PERIOD_DAYS: Record<Exclude<PeriodFilter, 'all'>, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
}

/** Applies search, category and date range — everything except status. */
export function applyFilters(
  receipts: Receipt[],
  { q, category, period }: Pick<ReceiptFilters, 'q' | 'category' | 'period'>,
) {
  const query = q.trim().toLowerCase()
  // "Last 7 days" = today plus the 6 days before it.
  const since =
    period === 'all'
      ? null
      : startOfDay(subDays(new Date(), PERIOD_DAYS[period] - 1))

  return receipts.filter(
    (r) =>
      (category === 'all' || r.category === category) &&
      (since === null || parseISO(r.date) >= since) &&
      (query === '' ||
        r.merchant.toLowerCase().includes(query) ||
        r.itemPreview?.some((item) => item.toLowerCase().includes(query))),
  )
}

export function filterByStatus(receipts: Receipt[], status: StatusFilter) {
  return status === 'all'
    ? receipts
    : receipts.filter((r) => r.status === status)
}

export function countByStatus(receipts: Receipt[]): StatusCounts {
  const needsReview = receipts.filter((r) => r.status === 'needs_review').length
  return {
    all: receipts.length,
    needs_review: needsReview,
    processed: receipts.length - needsReview,
  }
}

export function sortReceipts(receipts: Receipt[], sort: SortOption) {
  const sorted = [...receipts]
  switch (sort) {
    case 'date_desc':
      return sorted.sort((a, b) => b.date.localeCompare(a.date))
    case 'date_asc':
      return sorted.sort((a, b) => a.date.localeCompare(b.date))
    case 'amount_desc':
      return sorted.sort((a, b) => b.total - a.total)
    case 'amount_asc':
      return sorted.sort((a, b) => a.total - b.total)
  }
}

/** "Last 30 days · Dining" — describes what the current filters cover. */
export function describeScope({
  period,
  category,
}: Pick<ReceiptFilters, 'period' | 'category'>) {
  const parts = [PERIOD_OPTIONS.find((o) => o.value === period)?.label]
  if (category !== 'all') parts.push(CATEGORY_META[category].label)
  return parts.filter(Boolean).join(' · ')
}

export function optionValues<T>(options: Option<T>[]) {
  return options.map((o) => o.value)
}
