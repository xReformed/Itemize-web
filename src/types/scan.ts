import type { Receipt } from './receipt'

export type ScanStatus = 'uploading' | 'processing' | 'done' | 'failed'

/** One image or PDF going through upload → AI extraction. */
export interface ScanJob {
  id: string
  fileName: string
  fileSize?: number
  fileType?: string
  /** Object URL for a local thumbnail; only for files added this session. */
  previewUrl?: string
  status: ScanStatus
  /** Upload progress, 0–1. */
  progress: number
  /** The extracted receipt, once status is 'done'. */
  result?: Receipt
  /** Why it failed, when status is 'failed'. */
  error?: string
  /** Refused before upload (wrong type, too large), so retrying won't help. */
  rejected?: boolean
}
