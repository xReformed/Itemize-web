import type { ComponentProps } from 'react'
import { DialogContent } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

/**
 * Dialog for forms: a sheet pinned to the bottom edge on phones, a centered
 * dialog on larger screens. Give it one child laid out as header, scrolling
 * body and footer.
 */
export function FormDialogContent({
  className,
  ...props
}: ComponentProps<typeof DialogContent>) {
  return (
    <DialogContent
      className={cn(
        'flex max-h-[92svh] flex-col gap-0 overflow-hidden p-0',
        // Phones: a sheet pinned to the bottom edge.
        'top-auto bottom-0 left-0 max-w-full translate-x-0 translate-y-0 rounded-t-2xl rounded-b-none',
        'max-sm:data-open:slide-in-from-bottom-8',
        // Larger screens: a centered dialog.
        'sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl',
        className,
      )}
      {...props}
    />
  )
}
