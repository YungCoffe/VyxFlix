'use client'

import { CompassMark } from '@/components/compass-mark'
import { cn } from '@/lib/utils'

export function CompassLoader({
  size = 96,
  label,
  className,
  status = true,
}: {
  size?: number
  label?: string
  className?: string
  status?: boolean
}) {
  return (
    <div
      className={cn('flex flex-col items-center gap-3', className)}
      role={status ? 'status' : undefined}
      aria-live={status ? 'polite' : undefined}
      aria-hidden={status ? undefined : true}
    >
      <CompassMark
        size={size}
        variant="badge"
        animated
        aria-hidden
        className="pointer-events-none"
      />
      {status && label && <p className="text-body-sm text-muted-foreground">{label}</p>}
      {status && !label && <span className="sr-only">Carregando</span>}
    </div>
  )
}

export default CompassLoader
