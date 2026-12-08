import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { api } from '@/lib/apiClient'
import { analyticsKeys, receiptKeys } from '@/lib/queryKeys'
import type {
  BudgetSummary,
  MonthlySpending,
  ReviewQueue,
  SpendSummary,
  TopItem,
} from '@/types/analytics'
import type { Page } from '@/types/api'
import type { Receipt } from '@/types/receipt'

/**
 * Every request the dashboard makes, one hook per card. All are GETs; edits
 * happen on other pages, which invalidate these caches (see lib/queryKeys).
 *
 * Contract for the backend: JSON with camelCase fields, money in centavos,
 * dates as "yyyy-MM-dd", enums as snake_case strings ("needs_review").
 * Until Itemize-core serves an endpoint, src/mocks/handlers.ts answers it in dev.
 */

/** "2026-12" */
const thisMonth = () => format(new Date(), 'yyyy-MM')

// Requests

/** GET /api/analytics/summary?month=2026-12 → this month's total, vs last month, extremes */
export const getSpendSummary = (month: string, signal?: AbortSignal) =>
  api.get<SpendSummary>('/analytics/summary', { params: { month }, signal })

/** GET /api/analytics/spending-history?year=2026 → each month's spend by category */
export const getSpendingHistory = (year: number, signal?: AbortSignal) =>
  api.get<MonthlySpending[]>('/analytics/spending-history', {
    params: { year },
    signal,
  })

/** GET /api/analytics/budget?month=2026-12 → budget, spent so far, items itemized */
export const getBudgetSummary = (month: string, signal?: AbortSignal) =>
  api.get<BudgetSummary>('/analytics/budget', { params: { month }, signal })

/** GET /api/analytics/top-items?month=2026-12&limit=5 → biggest spends by item, highest first */
export const getTopItems = (
  month: string,
  limit: number,
  signal?: AbortSignal,
) =>
  api.get<TopItem[]>('/analytics/top-items', {
    params: { month, limit },
    signal,
  })

/** GET /api/receipts?sort=date_desc&pageSize=5 → newest receipts (same endpoint as the Receipts page) */
export const getRecentReceipts = (limit: number, signal?: AbortSignal) =>
  api.get<Page<Receipt>>('/receipts', {
    params: { sort: 'date_desc', pageSize: limit },
    signal,
  })

/** GET /api/receipts/review-queue?limit=5 → receipts needing review, plus this month's progress */
export const getReviewQueue = (limit: number, signal?: AbortSignal) =>
  api.get<ReviewQueue>('/receipts/review-queue', {
    params: { limit },
    signal,
  })

// Hooks

/** Total Monthly Spend card (and its "N receipts need review" banner). */
export function useSpendSummary(month = thisMonth()) {
  return useQuery({
    queryKey: analyticsKeys.summary(month),
    queryFn: ({ signal }) => getSpendSummary(month, signal),
  })
}

/** Spending History chart. */
export function useSpendingHistory(year = new Date().getFullYear()) {
  return useQuery({
    queryKey: analyticsKeys.spendingHistory(year),
    queryFn: ({ signal }) => getSpendingHistory(year, signal),
  })
}

/** Budget Left card. */
export function useBudgetSummary(month = thisMonth()) {
  return useQuery({
    queryKey: analyticsKeys.budget(month),
    queryFn: ({ signal }) => getBudgetSummary(month, signal),
  })
}

/** Top Items card. */
export function useTopItems({ month = thisMonth(), limit = 5 } = {}) {
  return useQuery({
    queryKey: analyticsKeys.topItems(month, limit),
    queryFn: ({ signal }) => getTopItems(month, limit, signal),
  })
}

/** Recent Receipts table. Returns just the receipts, not the page info. */
export function useRecentReceipts(limit = 5) {
  return useQuery({
    queryKey: receiptKeys.list({ sort: 'date_desc', pageSize: limit }),
    queryFn: ({ signal }) => getRecentReceipts(limit, signal),
    select: (page) => page.items,
  })
}

/** Review Queue card. */
export function useReviewQueue(limit = 5) {
  return useQuery({
    queryKey: receiptKeys.reviewQueue(limit),
    queryFn: ({ signal }) => getReviewQueue(limit, signal),
  })
}
