import { addDays, max, parseISO, startOfDay, subDays } from 'date-fns'
import { CATEGORY_ORDER } from '@/constants/categories'
import type { LineItem } from '@/types/expense'
import type { Cents } from '@/types/money'
import type { Category } from '@/types/receipt'

export type ExpensePeriod = '7d' | '30d' | '90d'

export const PERIOD_OPTIONS: { value: ExpensePeriod; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
]

export const PERIOD_DAYS: Record<ExpensePeriod, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
}

/** Start inclusive, end exclusive, both at midnight. */
export interface DateRange {
  start: Date
  end: Date
}

/** "Last 30 days" = today plus the 29 days before it; previous = the 30 days before that. */
export function periodRanges(period: ExpensePeriod, today = new Date()) {
  const days = PERIOD_DAYS[period]
  const end = addDays(startOfDay(today), 1)
  const start = subDays(end, days)
  return {
    current: { start, end },
    previous: { start: subDays(start, days), end: start },
    days,
  }
}

export function itemsInRange(items: LineItem[], { start, end }: DateRange) {
  return items.filter((item) => {
    const date = parseISO(item.date)
    return date >= start && date < end
  })
}

export const sumAmounts = (items: LineItem[]): Cents =>
  items.reduce((sum, item) => sum + item.amount, 0)

export type CategoryTotals = Record<Category, Cents>

export function totalsByCategory(items: LineItem[]): CategoryTotals {
  const totals = Object.fromEntries(
    CATEGORY_ORDER.map((c) => [c, 0]),
  ) as CategoryTotals
  for (const item of items) totals[item.category] += item.amount
  return totals
}

export const receiptCount = (items: LineItem[]) =>
  new Set(items.map((item) => item.receiptId)).size

/** Change against the previous period, or null when there's nothing to compare. */
export function changeRatio(current: Cents, previous: Cents) {
  return previous === 0 ? null : (current - previous) / previous
}

export interface SpendBucket {
  start: Date
  /** Days covered; the oldest weekly bucket can be shorter. */
  days: number
  byCategory: CategoryTotals
  total: Cents
}

/**
 * Splits a range into day or week buckets, newest bucket ending today.
 * Days with no receipts stay as empty buckets so the time axis is honest.
 */
export function bucketize(
  items: LineItem[],
  range: DateRange,
  bucketDays: number,
): SpendBucket[] {
  const count = Math.ceil(
    (range.end.getTime() - range.start.getTime()) / 86_400_000 / bucketDays,
  )

  return Array.from({ length: count }, (_, i) => {
    const end = subDays(range.end, (count - 1 - i) * bucketDays)
    const start = max([subDays(end, bucketDays), range.start])
    const bucketItems = itemsInRange(items, { start, end })
    return {
      start,
      days: Math.round((end.getTime() - start.getTime()) / 86_400_000),
      byCategory: totalsByCategory(bucketItems),
      total: sumAmounts(bucketItems),
    }
  })
}

export interface ItemSummary {
  name: string
  category: Category
  /** How many times it was bought. */
  count: number
  total: Cents
  avgPrice: Cents
  merchants: string[]
}

export function summarizeItems(items: LineItem[]): ItemSummary[] {
  const byName = new Map<string, LineItem[]>()
  for (const item of items) {
    byName.set(item.name, [...(byName.get(item.name) ?? []), item])
  }

  return [...byName.values()].map((group) => {
    const total = sumAmounts(group)
    return {
      name: group[0].name,
      category: group[0].category,
      count: group.length,
      total,
      avgPrice: Math.round(total / group.length),
      merchants: [...new Set(group.map((item) => item.merchant))],
    }
  })
}

export interface MerchantSummary {
  name: string
  visits: number
  total: Cents
}

export function summarizeMerchants(items: LineItem[]): MerchantSummary[] {
  const byName = new Map<string, LineItem[]>()
  for (const item of items) {
    byName.set(item.merchant, [...(byName.get(item.merchant) ?? []), item])
  }

  return [...byName.entries()]
    .map(([name, group]) => ({
      name,
      visits: receiptCount(group),
      total: sumAmounts(group),
    }))
    .sort((a, b) => b.total - a.total)
}

/** Round an axis maximum up to a clean whole-peso amount whose half is also whole. */
export function niceScaleMax(max: Cents): Cents {
  const pesos = Math.max(1, max / 100)
  const magnitude = 10 ** Math.floor(Math.log10(pesos))
  const step =
    [1, 2, 3, 4, 5, 6, 8, 10].find((m) => pesos <= m * magnitude) ?? 10
  return Math.round(step * magnitude * 100)
}
