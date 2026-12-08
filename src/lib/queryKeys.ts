/**
 * Cache keys for every API query, grouped by what they read. After a change,
 * invalidate a whole group, e.g. queryClient.invalidateQueries({ queryKey:
 * receiptKeys.all }) after editing a receipt, plus analyticsKeys.all since
 * totals move too.
 */

export const authKeys = {
  all: ['auth'] as const,
  /** The signed-in user, or null when signed out. */
  me: ['auth', 'me'] as const,
}

export const accountKeys = {
  all: ['account'] as const,
  /** Display name, monthly budget and other preferences. */
  profile: ['account', 'profile'] as const,
}

export const receiptKeys = {
  all: ['receipts'] as const,
  list: (params: object) => [...receiptKeys.all, 'list', params] as const,
  reviewQueue: (limit: number) =>
    [...receiptKeys.all, 'review-queue', limit] as const,
}

export const analyticsKeys = {
  all: ['analytics'] as const,
  summary: (month: string) => [...analyticsKeys.all, 'summary', month] as const,
  spendingHistory: (year: number) =>
    [...analyticsKeys.all, 'spending-history', year] as const,
  budget: (month: string) => [...analyticsKeys.all, 'budget', month] as const,
  topItems: (month: string, limit: number) =>
    [...analyticsKeys.all, 'top-items', month, limit] as const,
}
