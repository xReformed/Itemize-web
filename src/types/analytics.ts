import type { Cents } from './money'
import type { Category } from './receipt'

export interface MonthlySpending {
  /** yyyy-MM */
  month: string
  byCategory: Record<Category, Cents>
}

export interface SpendSummary {
  monthTotal: Cents
  previousMonthTotal: Cents
  receiptCount: number
  highest: { merchant: string; total: Cents }
  lowest: { merchant: string; total: Cents }
  needsReviewCount: number
}

export interface BudgetSummary {
  budget: Cents
  spent: Cents
  itemsItemized: number
}

export interface ReviewProgress {
  reviewed: number
  total: number
}

/** Spending on one line item (e.g. "Coffee") summed across receipts. */
export interface TopItem {
  name: string
  category: Category
  total: Cents
  receiptCount: number
  /** Unit-price change vs last month at one merchant, e.g. +0.12 = 12% pricier. */
  priceChange?: { ratio: number; merchant: string }
}
