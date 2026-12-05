import type {
  BudgetSummary,
  MonthlySpending,
  ReviewProgress,
  SpendSummary,
  TopItem,
} from '@/types/analytics'
import type { Receipt } from '@/types/receipt'
import { receipts } from './receipts'

/** Same receipts as the Receipts page, so both screens agree. */
export const recentReceipts: Receipt[] = receipts.slice(0, 5)

export const reviewQueue: Receipt[] = receipts.filter(
  (r) => r.status === 'needs_review',
)

export const spendingYear = 2026

export const spendingHistory: MonthlySpending[] = [
  { month: '2026-01', byCategory: { groceries: 52000, dining: 31000, transport: 24000 } },
  { month: '2026-02', byCategory: { groceries: 48000, dining: 26000, transport: 22000 } },
  { month: '2026-03', byCategory: { groceries: 50500, dining: 28000, transport: 25500 } },
  { month: '2026-04', byCategory: { groceries: 55000, dining: 34000, transport: 27000 } },
  { month: '2026-05', byCategory: { groceries: 49000, dining: 30000, transport: 23000 } },
  { month: '2026-06', byCategory: { groceries: 61000, dining: 38000, transport: 29000 } },
  { month: '2026-07', byCategory: { groceries: 53000, dining: 33000, transport: 26000 } },
  { month: '2026-08', byCategory: { groceries: 47000, dining: 27000, transport: 21000 } },
  { month: '2026-09', byCategory: { groceries: 51000, dining: 29500, transport: 24500 } },
  { month: '2026-10', byCategory: { groceries: 58000, dining: 36000, transport: 28000 } },
  { month: '2026-11', byCategory: { groceries: 64000, dining: 41000, transport: 31000 } },
  { month: '2026-12', byCategory: { groceries: 62450, dining: 38000, transport: 28000 } },
]

export const spendSummary: SpendSummary = {
  monthTotal: 128450, // = December above
  previousMonthTotal: 136000, // = November above
  receiptCount: 24,
  highest: { merchant: 'FreshMart', total: 21999 },
  lowest: { merchant: 'Bean & Brew', total: 350 },
  needsReviewCount: reviewQueue.length,
}

export const budgetSummary: BudgetSummary = {
  budget: 200000,
  spent: 128450,
  itemsItemized: 128,
}

export const reviewProgress: ReviewProgress = {
  reviewed: 22,
  total: 24,
}

/** This month, highest spend first. */
export const topItems: TopItem[] = [
  { name: 'Fuel', category: 'transport', total: 13500, receiptCount: 3, priceChange: { ratio: -0.04, merchant: 'Metro Fuel' } },
  { name: 'Coffee', category: 'dining', total: 8600, receiptCount: 12 },
  { name: 'Chicken breast', category: 'groceries', total: 7240, receiptCount: 5, priceChange: { ratio: 0.08, merchant: 'City Market' } },
  { name: 'Burrito bowl', category: 'dining', total: 5400, receiptCount: 4 },
  { name: 'Milk', category: 'groceries', total: 3885, receiptCount: 7, priceChange: { ratio: 0.12, merchant: 'FreshMart' } },
]
