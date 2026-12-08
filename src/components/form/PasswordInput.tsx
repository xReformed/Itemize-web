import { Eye, EyeOff } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

/** A password field with a button to show what's typed. */
export function PasswordInput({
  className,
  ...props
}: Omit<ComponentProps<'input'>, 'type'>) {
  const [shown, setShown] = useState(false)

  return (
    <div className="relative">
      <Input
        {...props}
        type={shown ? 'text' : 'password'}
        className={cn('h-10 pr-11', className)}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={shown ? 'Hide password' : 'Show password'}
        onClick={() => setShown((isShown) => !isShown)}
        className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
      >
        {shown ? <EyeOff /> : <Eye />}
      </Button>
    </div>
  )
}
