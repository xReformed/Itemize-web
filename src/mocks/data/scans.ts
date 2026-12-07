import type { Receipt } from '@/types/receipt'
import type { ScanJob } from '@/types/scan'
import { receipts } from './receipts'

const receipt = (id: string) => receipts.find((r) => r.id === id) as Receipt

/** Scans already finished before this visit, newest first. */
export const recentScans: ScanJob[] = [
  {
    id: 'scan-4',
    fileName: 'IMG_4127.HEIC',
    fileSize: 3_400_000,
    fileType: 'image/heic',
    status: 'failed',
    progress: 1,
    error: "Couldn't find a receipt in this photo",
  },
  {
    id: 'scan-3',
    fileName: 'IMG_4126.jpg',
    fileSize: 2_100_000,
    fileType: 'image/jpeg',
    status: 'done',
    progress: 1,
    result: receipt('r1'),
  },
  {
    id: 'scan-2',
    fileName: 'IMG_4125.jpg',
    fileSize: 1_800_000,
    fileType: 'image/jpeg',
    status: 'done',
    progress: 1,
    result: receipt('r2'),
  },
  {
    id: 'scan-1',
    fileName: 'urban-eats-receipt.pdf',
    fileSize: 420_000,
    fileType: 'application/pdf',
    status: 'done',
    progress: 1,
    result: receipt('r3'),
  },
]
