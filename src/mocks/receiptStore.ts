import { useSyncExternalStore } from 'react'
import type { ManualExpenseInput } from '@/types/expense'
import type { Receipt } from '@/types/receipt'
import { receipts as seedReceipts } from './data/receipts'

/**
 * Stand-in for the backend: the mock receipts plus anything added this session.
 * Lives in memory, so a refresh resets it. Swap for API calls (TanStack Query)
 * once the backend exists; the hook's callers won't need to change.
 */
let added: Receipt[] = []
let snapshot: Receipt[] = seedReceipts
const listeners = new Set<() => void>()

function publish() {
  // Newest first, like the seed data; same-day entries put the newest addition on top.
  snapshot = [...added, ...seedReceipts].sort((a, b) =>
    b.date.localeCompare(a.date),
  )
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => snapshot

/** All receipts, re-rendering when one is added or removed. */
export function useReceipts() {
  return useSyncExternalStore(subscribe, getSnapshot)
}

/** Saves spending that has no receipt, as a one-item receipt marked 'manual'. */
export function addManualExpense(input: ManualExpenseInput): Receipt {
  const receipt: Receipt = {
    id: `manual-${crypto.randomUUID()}`,
    merchant: input.paidTo || input.description,
    category: input.category,
    itemCount: 1,
    date: input.date,
    total: input.amount,
    status: 'processed',
    itemPreview: [input.description],
    source: 'manual',
    note: input.note || undefined,
  }
  added = [receipt, ...added]
  publish()
  return receipt
}

export function removeReceipt(id: string) {
  added = added.filter((r) => r.id !== id)
  publish()
}

/** The amount last entered for this description, so quick picks remember your usual fare. */
export function lastManualAmount(receipts: Receipt[], description: string) {
  return receipts.find(
    (r) => r.source === 'manual' && r.itemPreview?.[0] === description,
  )?.total
}
