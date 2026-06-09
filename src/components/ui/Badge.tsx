import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

type BadgeVariant = 'success' | 'warning' | 'danger' | 'accent' | 'muted'
type BadgeSize = 'sm' | 'md' | 'lg'

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  size?: BadgeSize
  score?: number
  className?: string
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  success: 'bg-[color:var(--success-light)] text-[color:var(--success)]',
  warning: 'bg-[color:var(--warning-light)] text-[color:var(--warning)]',
  danger:  'bg-[color:var(--danger-light)] text-[color:var(--danger)]',
  accent:  'bg-[color:var(--accent-light)] text-[color:var(--accent)]',
  muted:   'bg-[color:var(--muted-bg)] text-[color:var(--muted)]',
}

const SIZE_STYLES: Record<BadgeSize, string> = {
  sm: 'text-[10px] px-1.5 py-0.5',
  md: 'text-xs px-2.5 py-1',
  lg: 'text-sm px-3 py-1.5',
}

function scoreToVariant(score: number): BadgeVariant {
  if (score >= 80) return 'success'
  if (score >= 50) return 'warning'
  return 'danger'
}

export function Badge({ children, variant, size = 'md', score, className }: BadgeProps) {
  const resolvedVariant = score !== undefined ? scoreToVariant(score) : (variant ?? 'muted')

  return (
    <span className={cn(
      'inline-flex items-center gap-1 rounded-full font-semibold leading-none border border-transparent',
      VARIANT_STYLES[resolvedVariant],
      SIZE_STYLES[size],
      className
    )}>
      {children}
    </span>
  )
}

/* Convenience wrappers */
export function ScoreBadge({ score }: { score: number }) {
  return <Badge score={score} size="md">{score}%</Badge>
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    new: 'accent', reviewed: 'muted', shortlisted: 'success',
    interview_scheduled: 'warning', rejected: 'danger', hired: 'success',
    new_lead: 'accent', contacted: 'muted', qualified: 'warning', converted: 'success',
    open: 'success', closed: 'danger', paused: 'warning',
  }
  const label = status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  return <Badge variant={map[status] ?? 'muted'} size="sm">{label}</Badge>
}

export function PriorityBadge({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  const map: Record<string, BadgeVariant> = { high: 'danger', medium: 'warning', low: 'muted' }
  return <Badge variant={map[priority]} size="sm">{priority.toUpperCase()}</Badge>
}
