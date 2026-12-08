/** One page of a list endpoint, e.g. GET /api/receipts?page=2&pageSize=10. */
export interface Page<T> {
  items: T[]
  /** Matches across all pages, for "Showing 11–20 of 58". */
  total: number
  page: number
  pageSize: number
}
