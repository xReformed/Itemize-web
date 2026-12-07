import { useCallback, useEffect, useRef, useState } from 'react'
import { mockScanReceipt, type ScanEvent } from '@/mocks/scanService'
import type { ScanJob } from '@/types/scan'
import { formatCount, formatCurrency } from '@/utils/format'
import {
  isActive,
  type RejectedFile,
  rejectionMessage,
} from '../utils/scanFiles'

/**
 * Tracks every file the user adds through upload → AI extraction → result.
 * Newest first. Swap mockScanReceipt for the real API call when it exists.
 */
export function useScanQueue(initialJobs: ScanJob[] = []) {
  const [jobs, setJobs] = useState(initialJobs)
  /** Read out by an aria-live region so screen reader users hear results. */
  const [announcement, setAnnouncement] = useState('')
  const cancels = useRef(new Map<string, () => void>())
  const objectUrls = useRef(new Set<string>())

  const update = useCallback((id: string, patch: Partial<ScanJob>) => {
    setJobs((current) =>
      current.map((job) => (job.id === id ? { ...job, ...patch } : job)),
    )
  }, [])

  const start = useCallback(
    (id: string, fileName: string) => {
      const onEvent = (event: ScanEvent) => {
        switch (event.type) {
          case 'progress':
            update(id, { progress: event.progress })
            break
          case 'processing':
            update(id, { status: 'processing', progress: 1 })
            break
          case 'done': {
            const { merchant, itemCount, total, status } = event.receipt
            cancels.current.delete(id)
            update(id, { status: 'done', result: event.receipt })
            setAnnouncement(
              `${merchant} scanned: ${formatCount(itemCount, 'item')}, ${formatCurrency(total)}.` +
                (status === 'needs_review' ? ' Needs review.' : ''),
            )
            break
          }
          case 'failed':
            cancels.current.delete(id)
            update(id, { status: 'failed', error: event.error })
            setAnnouncement(`${fileName} couldn't be read. ${event.error}`)
            break
        }
      }
      cancels.current.set(id, mockScanReceipt(onEvent))
    },
    [update],
  )

  const addFiles = useCallback(
    (files: File[]) => {
      if (files.length === 0) return
      const added: ScanJob[] = files.map((file) => {
        // Browsers other than Safari can't show HEIC; the thumbnail falls back to an icon.
        const previewUrl = file.type.startsWith('image/')
          ? URL.createObjectURL(file)
          : undefined
        if (previewUrl) objectUrls.current.add(previewUrl)
        return {
          id: crypto.randomUUID(),
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          previewUrl,
          status: 'uploading',
          progress: 0,
        }
      })
      setJobs((current) => [...added, ...current])
      added.forEach((job) => start(job.id, job.fileName))
      setAnnouncement(
        `Scanning ${added.length} ${added.length === 1 ? 'receipt' : 'receipts'}`,
      )
    },
    [start],
  )

  const addRejected = useCallback((rejections: RejectedFile[]) => {
    if (rejections.length === 0) return
    const rejected: ScanJob[] = rejections.map((rejection) => ({
      id: crypto.randomUUID(),
      fileName: rejection.file.name,
      fileSize: rejection.file.size,
      fileType: rejection.file.type,
      status: 'failed',
      progress: 0,
      error: rejectionMessage(rejection),
      rejected: true,
    }))
    setJobs((current) => [...rejected, ...current])
    setAnnouncement(
      rejected.map((job) => `${job.fileName}: ${job.error}`).join('. '),
    )
  }, [])

  const retry = useCallback(
    (job: ScanJob) => {
      update(job.id, {
        status: 'uploading',
        progress: 0,
        error: undefined,
      })
      start(job.id, job.fileName)
    },
    [start, update],
  )

  const discard = (toRemove: ScanJob[]) => {
    for (const job of toRemove) {
      cancels.current.get(job.id)?.()
      cancels.current.delete(job.id)
      if (job.previewUrl && objectUrls.current.delete(job.previewUrl)) {
        URL.revokeObjectURL(job.previewUrl)
      }
    }
    const ids = new Set(toRemove.map((job) => job.id))
    setJobs((current) => current.filter((job) => !ids.has(job.id)))
  }

  const remove = (job: ScanJob) => discard([job])
  const clearFinished = () => discard(jobs.filter((job) => !isActive(job)))

  // Leaving the page stops the fake uploads and frees the thumbnails.
  useEffect(() => {
    const running = cancels.current
    const urls = objectUrls.current
    return () => {
      running.forEach((cancel) => cancel())
      running.clear()
      urls.forEach((url) => URL.revokeObjectURL(url))
      urls.clear()
    }
  }, [])

  return {
    jobs,
    announcement,
    addFiles,
    addRejected,
    retry,
    remove,
    clearFinished,
  }
}
