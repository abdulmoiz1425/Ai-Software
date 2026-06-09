import { cn } from '@/lib/utils'

type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl'

const SIZE_MAP: Record<SpinnerSize, string> = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-9 h-9 border-[3px]',
  xl: 'w-14 h-14 border-4',
}

export function Spinner({ size = 'md', className }: { size?: SpinnerSize; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-full border-t-transparent animate-spin',
        SIZE_MAP[size],
        className
      )}
      style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
    />
  )
}

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center flex-col gap-4">
      <Spinner size="xl" />
      <p className="text-sm animate-pulse" style={{ color: 'var(--muted)' }}>Loading...</p>
    </div>
  )
}
