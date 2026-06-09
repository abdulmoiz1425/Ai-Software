import { cn } from '@/lib/utils'
import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  padding?: 'sm' | 'md' | 'lg' | 'none'
  hover?: boolean
  onClick?: () => void
  accentTop?: boolean
}

interface CardHeaderProps {
  title: string
  subtitle?: string
  action?: ReactNode
  icon?: ReactNode
  iconColor?: string
}

const PADDING = { none: '', sm: 'p-5', md: 'p-6', lg: 'p-8' }

export function Card({ children, className, padding = 'md', hover = false, onClick, accentTop = false }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'glass animate-fade-in-up relative overflow-hidden',
        PADDING[padding],
        hover && 'hover-lift cursor-pointer',
        onClick && 'cursor-pointer hover-lift',
        className
      )}
    >
      {accentTop && (
        <div className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: 'var(--grad-accent)' }} />
      )}
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, action, icon, iconColor }: CardHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div className="flex items-center gap-3.5">
        {icon && (
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: iconColor ? `${iconColor}18` : 'var(--accent-light)',
              color: iconColor ?? 'var(--accent)',
              border: iconColor ? `1px solid ${iconColor}25` : '1px solid var(--accent-light)',
            }}>
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-[15px] font-bold leading-none" style={{ color: 'var(--foreground)' }}>{title}</h3>
          {subtitle && <p className="text-[12px] mt-1 leading-snug" style={{ color: 'var(--muted)' }}>{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0 ml-3">{action}</div>}
    </div>
  )
}

export function StatCard({
  label,
  value,
  trend,
  trendUp,
  icon,
  color = 'accent',
  subtitle,
}: {
  label: string
  value: string | number
  trend?: string
  trendUp?: boolean
  icon: ReactNode
  color?: 'accent' | 'success' | 'warning' | 'danger'
  subtitle?: string
}) {
  const colorMap = {
    accent:  { grad: 'var(--grad-accent)', bg: 'var(--accent-light)',   fg: 'var(--accent)',  glow: 'var(--accent-glow)' },
    success: { grad: 'var(--grad-green)',  bg: 'var(--success-light)',  fg: 'var(--success)', glow: 'rgba(52,211,153,0.25)' },
    warning: { grad: 'var(--grad-warm)',   bg: 'var(--warning-light)',  fg: 'var(--warning)', glow: 'rgba(245,158,11,0.25)' },
    danger:  { grad: 'var(--grad-warm)',   bg: 'var(--danger-light)',   fg: 'var(--danger)',  glow: 'rgba(239,68,68,0.25)' },
  }
  const { grad, bg, fg, glow } = colorMap[color]

  return (
    <div className="glass hover-lift animate-fade-in-up relative overflow-hidden cursor-default p-6">
      {/* Background glow blob */}
      <div className="absolute -top-4 -right-4 w-28 h-28 rounded-full opacity-[0.07] pointer-events-none"
        style={{ background: grad, filter: 'blur(20px)' }} />

      <div className="relative flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--muted)' }}>{label}</p>
          <p className="text-[2.2rem] font-black tracking-tight mt-2 leading-none" style={{ color: 'var(--foreground)' }}>
            {value}
          </p>
          {subtitle && (
            <p className="text-[12px] mt-2" style={{ color: 'var(--muted)' }}>{subtitle}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1.5 mt-2.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg"
                style={{
                  background: trendUp ? 'var(--success-light)' : 'var(--danger-light)',
                  color:      trendUp ? 'var(--success)'       : 'var(--danger)',
                }}>
                {trendUp ? '↑' : '↓'} {trend}
              </span>
            </div>
          )}
        </div>
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ml-4"
          style={{
            background: bg,
            color: fg,
            boxShadow: `0 4px 16px ${glow}`,
          }}>
          {icon}
        </div>
      </div>
    </div>
  )
}
