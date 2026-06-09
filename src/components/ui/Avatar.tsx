import { cn } from '@/lib/utils'

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl'

const SIZE_MAP: Record<AvatarSize, { outer: string; text: string }> = {
  sm: { outer: 'w-7 h-7', text: 'text-[10px]' },
  md: { outer: 'w-9 h-9', text: 'text-xs' },
  lg: { outer: 'w-12 h-12', text: 'text-sm' },
  xl: { outer: 'w-16 h-16', text: 'text-lg' },
}

interface AvatarProps {
  initials: string
  size?: AvatarSize
  className?: string
}

const COLORS = [
  { bg: 'rgba(99,102,241,0.2)',  fg: '#818cf8' },
  { bg: 'rgba(16,185,129,0.2)',  fg: '#34d399' },
  { bg: 'rgba(245,158,11,0.2)',  fg: '#fbbf24' },
  { bg: 'rgba(239,68,68,0.2)',   fg: '#f87171' },
  { bg: 'rgba(168,85,247,0.2)',  fg: '#c084fc' },
  { bg: 'rgba(59,130,246,0.2)',  fg: '#60a5fa' },
]

function pickColor(initials: string) {
  const idx = initials.charCodeAt(0) % COLORS.length
  return COLORS[idx]
}

export function Avatar({ initials, size = 'md', className }: AvatarProps) {
  const { outer, text } = SIZE_MAP[size]
  const { bg, fg } = pickColor(initials)

  return (
    <div
      className={cn('rounded-full flex items-center justify-center font-bold shrink-0', outer, text, className)}
      style={{ background: bg, color: fg }}
    >
      {initials.slice(0, 2).toUpperCase()}
    </div>
  )
}
