import { Camera, ReceiptText, ScanLine, Upload } from 'lucide-react'
import { type ChangeEvent, type ReactNode, useRef } from 'react'
import { ErrorCode, useDropzone } from 'react-dropzone'
import { CardHeading, DashboardCard } from '@/components/DashboardCard'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import {
  ACCEPTED_FILES,
  ACCEPTED_LABELS,
  MAX_FILE_SIZE,
  type RejectedFile,
} from '../utils/scanFiles'

type ReceiptDropzoneProps = {
  onFiles: (files: File[]) => void
  onRejected: (rejections: RejectedFile[]) => void
  /** Shown under the drop area, e.g. a link to add an expense by hand. */
  footer?: ReactNode
}

export function ReceiptDropzone({
  onFiles,
  onRejected,
  footer,
}: ReceiptDropzoneProps) {
  const cameraInput = useRef<HTMLInputElement>(null)

  const { getRootProps, getInputProps, open, isDragAccept, isDragReject } =
    useDropzone({
      accept: ACCEPTED_FILES,
      maxSize: MAX_FILE_SIZE,
      multiple: true,
      // The buttons open the picker, so the drop area isn't one big click/tab target.
      noClick: true,
      noKeyboard: true,
      onDrop: (accepted, rejections) => {
        onFiles(accepted)
        onRejected(rejections)
      },
    })

  // The camera input skips react-dropzone, so it repeats the size check itself.
  const handleCapture = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    onFiles(files.filter((file) => file.size <= MAX_FILE_SIZE))
    onRejected(
      files
        .filter((file) => file.size > MAX_FILE_SIZE)
        .map((file) => ({
          file,
          errors: [{ code: ErrorCode.FileTooLarge, message: 'File too large' }],
        })),
    )
  }

  return (
    <DashboardCard>
      <CardHeading
        icon={ScanLine}
        title="New Scan"
        action={
          <span className="text-xs text-muted-foreground">
            Several at once is fine
          </span>
        }
      />
      <CardContent>
        <div
          {...getRootProps({
            className: cn(
              'glow-dropzone relative flex flex-col items-center rounded-xl border-2 border-dashed border-white/10 px-6 py-10 text-center transition-colors md:py-14',
              isDragAccept && 'border-brand bg-brand/5',
              isDragReject && 'border-danger bg-danger/5',
            ),
          })}
        >
          <input {...getInputProps()} />
          <input
            ref={cameraInput}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={handleCapture}
          />

          <ScanFrame active={isDragAccept} />

          <h3 className="mt-6 text-base font-semibold">
            {isDragReject ? (
              'Only images or PDFs'
            ) : isDragAccept ? (
              'Release to scan'
            ) : (
              <>
                <span className="md:hidden">Add a receipt</span>
                <span className="hidden md:inline">Drop receipts here</span>
              </>
            )}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            <span className="md:hidden">
              Snap a photo or pick one from your files.
            </span>
            <span className="hidden md:inline">
              Drag in photos or PDFs, and Itemize reads the merchant, every item
              and the total.
            </span>
          </p>

          <div className="mt-6 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Button
              size="lg"
              className="h-10 rounded-xl px-4 md:hidden"
              onClick={() => cameraInput.current?.click()}
            >
              <Camera />
              Take photo
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-10 rounded-xl px-4 md:hidden"
              onClick={open}
            >
              <Upload />
              Upload
            </Button>
            <Button
              size="lg"
              className="hidden h-10 rounded-xl px-4 md:inline-flex"
              onClick={open}
            >
              <Upload />
              Browse files
            </Button>
          </div>

          <p className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-xs text-muted-foreground">
            {ACCEPTED_LABELS.map((label) => (
              <span
                key={label}
                className="rounded-md bg-white/5 px-1.5 py-0.5 font-medium text-foreground/80"
              >
                {label}
              </span>
            ))}
            <span className="ml-1">up to 10 MB each</span>
          </p>
        </div>
        {footer}
      </CardContent>
    </DashboardCard>
  )
}

/** Corner brackets around a receipt, like a camera viewfinder. */
function ScanFrame({ active }: { active: boolean }) {
  const corner = 'absolute size-5 border-current'

  return (
    <div aria-hidden className="relative h-28 w-24">
      <span
        className={cn(
          corner,
          'top-0 left-0 rounded-tl-lg border-t-2 border-l-2 text-violet-400',
        )}
      />
      <span
        className={cn(
          corner,
          'top-0 right-0 rounded-tr-lg border-t-2 border-r-2 text-sky-400',
        )}
      />
      <span
        className={cn(
          corner,
          'bottom-0 left-0 rounded-bl-lg border-b-2 border-l-2 text-violet-400',
        )}
      />
      <span
        className={cn(
          corner,
          'right-0 bottom-0 rounded-br-lg border-r-2 border-b-2 text-sky-400',
        )}
      />

      <div className="absolute inset-3 grid place-items-center rounded-md bg-white/4 ring-1 ring-white/8">
        <ReceiptText className="size-9 text-foreground/80" strokeWidth={1.5} />
      </div>

      <span
        className={cn(
          'absolute inset-x-1.5 top-1/2 h-0.5 rounded-full bg-linear-to-r from-violet-400 via-brand to-sky-400 shadow-[0_0_12px_2px] shadow-brand/60',
          active && 'animate-scan-line motion-reduce:animate-none',
        )}
      />
    </div>
  )
}
