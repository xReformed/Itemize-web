import type { Cents } from './money'
import type { Category, Receipt } from './receipt'

export interface MonthlySpending {
  /** yyyy-MM */
  month: string
  byCategory: Record<Category, Cents>
}

export interface MerchantTotal {
  merchant: string
  total: Cents
}

export interface SpendSummary {
  monthTotal: Cents
  /** 0 when nothing was spent last month, so there's nothing to compare with. */
  previousMonthTotal: Cents
  receiptCount: number
  /** The month's largest receipt; absent when the month has none. */
  highest?: MerchantTotal
  /** The month's smallest receipt; absent when the month has none. */
  lowest?: MerchantTotal
  needsReviewCount: number
}

export interface BudgetSummary {
  /** The monthly budget; absent until the user sets one. */
  budget?: Cents
  /** This month's spending. */
  spent: Cents
  itemsItemized: number
}

export interface ReviewProgress {
  reviewed: number
  total: number
}

/** Receipts waiting for a human check, and how far this month's scans are through review. */
export interface ReviewQueue {
  receipts: Receipt[]
  progress: ReviewProgress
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
