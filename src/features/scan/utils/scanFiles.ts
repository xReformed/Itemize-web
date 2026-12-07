import { ErrorCode, type FileError } from 'react-dropzone'
import type { ScanJob } from '@/types/scan'

export const MAX_FILE_SIZE = 10 * 1024 * 1024

/** What the AI can read. HEIC/HEIF is what iPhones save photos as. */
export const ACCEPTED_FILES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/heic': ['.heic'],
  'image/heif': ['.heif'],
  'application/pdf': ['.pdf'],
}

export const ACCEPTED_LABELS = ['JPG', 'PNG', 'HEIC', 'PDF']

/** A file refused before upload. Wider than react-dropzone's FileRejection so camera picks fit too. */
export type RejectedFile = { file: File; errors: readonly FileError[] }

export function rejectionMessage({ errors }: RejectedFile) {
  switch (errors[0]?.code) {
    case ErrorCode.FileTooLarge:
      return 'Larger than 10 MB. Try a smaller photo.'
    case ErrorCode.FileInvalidType:
      return 'Not an image or PDF'
    default:
      return errors[0]?.message ?? "Couldn't add this file"
  }
}

export const isPdf = (type?: string) => type === 'application/pdf'

export const isActive = (job: ScanJob) =>
  job.status === 'uploading' || job.status === 'processing'
