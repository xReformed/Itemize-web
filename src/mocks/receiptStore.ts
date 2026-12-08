import { useSyncExternalStore } from 'react'
import type { ManualExpenseInput } from '@/types/expense'
import type { Receipt } from '@/types/receipt'
import { receipts as seedReceipts } from './data/receipts'

/**
 * Stand-in for the backend: the mock receipts plus anything added, edited or
 * deleted this session. Lives in memory, so a refresh resets it. Swap for API
 * calls (TanStack Query) once the backend exists; callers won't need to change.
 */
let added: Receipt[] = []
/** Edited copies, by id. Kept as whole objects so unchanged receipts keep their identity. */
const edited = new Map<string, Receipt>()
const deleted = new Set<string>()
let snapshot: Receipt[] = seedReceipts
const listeners = new Set<() => void>()

function publish() {
  // Newest first, like the seed data; same-day entries put the newest addition on top.
  snapshot = [...added, ...seedReceipts]
    .filter((r) => !deleted.has(r.id))
    .map((r) => edited.get(r.id) ?? r)
    .sort((a, b) => b.date.localeCompare(a.date))
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => snapshot

/** All receipts, re-rendering when one is added, edited or deleted. */
export function useReceipts() {
  return useSyncExternalStore(subscribe, getSnapshot)
}

/** A receipt the AI just finished reading. */
export function addReceipt(receipt: Receipt) {
  added = [receipt, ...added]
  publish()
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
  addReceipt(receipt)
  return receipt
}

export function updateReceipt(id: string, patch: Partial<Receipt>) {
  const current = snapshot.find((r) => r.id === id)
  if (!current) return
  edited.set(id, { ...current, ...patch, id })
  publish()
}

/** Puts back an earlier copy of a receipt, exactly as it was (Undo after an edit). */
export function revertReceipt(receipt: Receipt) {
  edited.set(receipt.id, receipt)
  publish()
}

/** Hides a receipt; restoreReceipt brings it back (for Undo). */
export function deleteReceipt(id: string) {
  deleted.add(id)
  publish()
}

export function restoreReceipt(id: string) {
  deleted.delete(id)
  publish()
}

/** Removes something added this session outright (Undo right after adding). */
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
