import { format } from 'date-fns'
import type { Receipt } from '@/types/receipt'
import { addReceipt } from './receiptStore'

export type ScanEvent =
  | { type: 'progress'; progress: number }
  | { type: 'processing' }
  | { type: 'done'; receipt: Receipt }
  | { type: 'failed'; error: string }

type Outcome = { receipt: Omit<Receipt, 'id' | 'date'> } | { error: string }

/** Results cycle in this order so every state shows up while testing. */
const OUTCOMES: Outcome[] = [
  {
    receipt: {
      merchant: 'Green Grocer',
      category: 'groceries',
      itemCount: 8,
      total: 3125,
      status: 'processed',
      itemPreview: ['Avocados', 'Limes', 'Cilantro', 'Tomatoes'],
    },
  },
  {
    receipt: {
      merchant: 'Pizza Corner',
      category: 'dining',
      itemCount: 3,
      total: 4280,
      status: 'needs_review',
      issues: ['merchant_unclear'],
      itemPreview: ['Large margherita', 'Garlic knots', 'Soda'],
    },
  },
  {
    receipt: {
      merchant: 'Noodle House',
      category: 'dining',
      itemCount: 4,
      total: 3960,
      status: 'processed',
      itemPreview: ['Ramen', 'Gyoza', 'Edamame', 'Green tea'],
    },
  },
  { error: 'Too blurry to read. Try again in better light.' },
]

let nextOutcome = 0

/**
 * Pretends to upload a receipt and run AI extraction, emitting the same stages
 * the real API will: upload progress → processing → result. Returns a cancel function.
 * Replace with the real upload + job polling once the backend exists.
 */
export function mockScanReceipt(onEvent: (event: ScanEvent) => void) {
  const outcome = OUTCOMES[nextOutcome++ % OUTCOMES.length]
  let progress = 0
  let processingTimer: number | undefined

  const uploadTimer = window.setInterval(() => {
    progress = Math.min(1, progress + 0.06 + Math.random() * 0.08)
    onEvent({ type: 'progress', progress })
    if (progress < 1) return

    window.clearInterval(uploadTimer)
    onEvent({ type: 'processing' })
    processingTimer = window.setTimeout(() => {
      if ('error' in outcome) {
        onEvent({ type: 'failed', error: outcome.error })
        return
      }
      const receipt: Receipt = {
        ...outcome.receipt,
        id: `scan-${crypto.randomUUID()}`,
        date: format(new Date(), 'yyyy-MM-dd'),
      }
      // The backend saves what it read, so the receipt shows up everywhere.
      addReceipt(receipt)
      onEvent({ type: 'done', receipt })
    }, 2400)
  }, 120)

  return () => {
    window.clearInterval(uploadTimer)
    window.clearTimeout(processingTimer)
  }
}
