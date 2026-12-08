import { type ReactNode, useId } from 'react'
import { Label } from '@/components/ui/label'

type FormFieldProps = {
  label: string
  optional?: boolean
  error?: string
  /** Receives the id and aria props that tie the input to its label and error. */
  children: (fieldProps: {
    id: string
    'aria-invalid': boolean
    'aria-describedby'?: string
  }) => ReactNode
}

/** A label, an input and its error message, wired together for screen readers. */
export function FormField({ label, optional, error, children }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-xs">
        {label}
        {optional && (
          <span className="font-normal text-muted-foreground">Optional</span>
        )}
      </Label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
