import { PenLine } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { AddExpenseDialog } from '@/features/expenses'
import {
  HowItWorksCard,
  ReceiptDropzone,
  ScanQueueCard,
  ScanTipsCard,
  useScanQueue,
} from '@/features/scan'
import { recentScans } from '@/mocks/data/scans'

export function ScanPage() {
  const {
    jobs,
    announcement,
    addFiles,
    addRejected,
    retry,
    remove,
    clearFinished,
  } = useScanQueue(recentScans)

  return (
    <>
      <PageHeader
        title="Scan Receipt"
        description="Add a photo or PDF and Itemize reads every line for you."
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          <ReceiptDropzone
            onFiles={addFiles}
            onRejected={addRejected}
            footer={
              <p className="mt-3 flex flex-wrap items-center justify-center gap-x-1.5 text-sm text-muted-foreground">
                No receipt, like a jeepney fare?
                <AddExpenseDialog
                  trigger={
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-md px-1 font-medium text-foreground underline-offset-4 hover:underline"
                    />
                  }
                >
                  <PenLine className="size-3.5" aria-hidden />
                  Add it manually
                </AddExpenseDialog>
              </p>
            }
          />
          <ScanQueueCard
            jobs={jobs}
            onRetry={retry}
            onRemove={remove}
            onClearFinished={clearFinished}
          />
        </div>

        <aside
          aria-label="Scanning help"
          className="grid content-start gap-4 md:grid-cols-2 xl:grid-cols-1"
        >
          <HowItWorksCard />
          <ScanTipsCard />
        </aside>
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </>
  )
}
