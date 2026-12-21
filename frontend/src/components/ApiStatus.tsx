import { useHealth } from '@/hooks/useApi'
import { cn } from '@/utils/cn'

export function ApiStatus() {
  const { isPending, isError } = useHealth()
  const label = isPending ? 'Checking API' : isError ? 'API offline' : 'API connected'

  return (
    <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
      <span
        aria-hidden
        className={cn('size-2 rounded-full', isPending ? 'bg-brass' : isError ? 'bg-destructive' : 'bg-emerald-600')}
      />
      {label}
    </p>
  )
}
