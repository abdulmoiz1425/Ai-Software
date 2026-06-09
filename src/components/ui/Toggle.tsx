'use client'

import { cn } from '@/lib/utils'

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  size?: 'sm' | 'md'
}

export function Toggle({ checked, onChange, label, description, disabled = false, size = 'md' }: ToggleProps) {
  const trackW = size === 'sm' ? 'w-8'  : 'w-11'
  const trackH = size === 'sm' ? 'h-4'  : 'h-6'
  const thumbS = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'
  const thumbX = size === 'sm'
    ? checked ? 'translate-x-4' : 'translate-x-0.5'
    : checked ? 'translate-x-5' : 'translate-x-1'

  return (
    <label className={cn('flex items-center gap-3 cursor-pointer group', disabled && 'opacity-50 cursor-not-allowed')}>
      <button
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn('relative inline-flex shrink-0 rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2', trackW, trackH)}
        style={{
          background:  checked ? 'var(--accent)' : 'var(--muted-bg)',
          boxShadow:   checked ? '0 0 0 2px var(--accent-light)' : 'none',
          border:      '1px solid var(--card-border)',
        }}
      >
        <span
          className={cn('inline-block rounded-full bg-white shadow transition-transform duration-200', thumbS, thumbX)}
          style={{ marginTop: 'auto', marginBottom: 'auto', position: 'absolute', top: '50%', transform: `translateY(-50%) ${checked ? (size === 'sm' ? 'translateX(1rem)' : 'translateX(1.25rem)') : 'translateX(0.25rem)'}` }}
        />
      </button>

      {(label || description) && (
        <div className="flex-1 min-w-0">
          {label && (
            <p className="text-sm font-medium leading-none" style={{ color: 'var(--foreground)' }}>{label}</p>
          )}
          {description && (
            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>{description}</p>
          )}
        </div>
      )}
    </label>
  )
}
